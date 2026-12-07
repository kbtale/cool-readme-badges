import { fetchWithTimeout } from '../fetcher/http.js';

const GITHUB_API_BASE = 'https://api.github.com';

export interface GithubInstallationSummary {
  id: number;
  account: { login: string; type: string };
}

export interface GithubRepoMetadata {
  name: string;
  fullName: string;
  defaultBranch: string;
  private: boolean;
}

export interface GithubRepoFile {
  path: string;
  content: string;
  sha: string;
}

export interface RepoFileChange {
  path: string;
  content: string | null;
}

function githubHeaders(token: string, hasBody = false): Record<string, string> {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'cool-readme-badges-app',
    ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
  };
}

function repoBaseUrl(owner: string, repo: string): string {
  return `${GITHUB_API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
}

function encodeRepoPath(filePath: string): string {
  return filePath.split('/').map(encodeURIComponent).join('/');
}

async function githubFetchJson<T>(url: string, token: string, init: RequestInit = {}): Promise<T> {
  const response = await fetchWithTimeout(url, {
    ...init,
    headers: {
      ...githubHeaders(token, Boolean(init.body)),
      ...(init.headers as Record<string, string> | undefined),
    },
  });
  if (!response.ok) {
    const bodyText = await response.text().catch(() => '');
    throw new Error(`GitHub API ${response.status} on ${url}: ${bodyText.slice(0, 240)}`);
  }
  return (await response.json()) as T;
}

async function githubFetchOrNull<T>(url: string, token: string, errorLabel: string): Promise<T | null> {
  const response = await fetchWithTimeout(url, { headers: githubHeaders(token) });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Failed to ${errorLabel} (${response.status})`);
  return (await response.json()) as T;
}

export async function listAppInstallations(appJwt: string): Promise<GithubInstallationSummary[]> {
  const results: GithubInstallationSummary[] = [];
  for (let page = 1; page <= 20; page++) {
    const batch = await githubFetchJson<GithubInstallationSummary[]>(
      `${GITHUB_API_BASE}/app/installations?per_page=100&page=${page}`,
      appJwt
    );
    results.push(...batch);
    if (batch.length < 100) break;
  }
  return results;
}

export async function getAppInstallation(
  appJwt: string,
  installationId: number
): Promise<GithubInstallationSummary | null> {
  return githubFetchOrNull<GithubInstallationSummary>(
    `${GITHUB_API_BASE}/app/installations/${installationId}`,
    appJwt,
    'lookup installation'
  );
}

export async function createInstallationToken(appJwt: string, installationId: number): Promise<string> {
  const data = await githubFetchJson<{ token: string }>(
    `${GITHUB_API_BASE}/app/installations/${installationId}/access_tokens`,
    appJwt,
    { method: 'POST' }
  );
  return data.token;
}

export async function exchangeOAuthCode(
  clientId: string,
  clientSecret: string,
  code: string
): Promise<string> {
  const response = await fetchWithTimeout('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, code }),
  });
  if (!response.ok) throw new Error(`GitHub OAuth token exchange failed (${response.status})`);

  const payload = (await response.json()) as { access_token?: string; error_description?: string };
  if (!payload.access_token) {
    throw new Error(payload.error_description ?? 'GitHub OAuth returned no access token');
  }
  return payload.access_token;
}

export async function getAuthenticatedUser(userToken: string): Promise<{ login: string }> {
  return githubFetchJson<{ login: string }>(`${GITHUB_API_BASE}/user`, userToken);
}

export async function listUserInstallations(userToken: string): Promise<GithubInstallationSummary[]> {
  const payload = await githubFetchJson<{ installations?: GithubInstallationSummary[] }>(
    `${GITHUB_API_BASE}/user/installations?per_page=100`,
    userToken
  );
  return payload.installations ?? [];
}

export async function getRepoMetadata(
  token: string,
  owner: string,
  repo: string
): Promise<GithubRepoMetadata | null> {
  const data = await githubFetchOrNull<{
    name: string;
    full_name: string;
    default_branch: string;
    private: boolean;
  }>(repoBaseUrl(owner, repo), token, `fetch repo ${owner}/${repo}`);

  if (!data) return null;
  return {
    name: data.name,
    fullName: data.full_name,
    defaultBranch: data.default_branch || 'main',
    private: data.private,
  };
}

export async function getRepoFile(
  token: string,
  owner: string,
  repo: string,
  filePath: string,
  branch: string
): Promise<GithubRepoFile | null> {
  const data = await githubFetchOrNull<{
    type?: string;
    content?: string;
    encoding?: string;
    sha?: string;
    path?: string;
  }>(
    `${repoBaseUrl(owner, repo)}/contents/${encodeRepoPath(filePath)}?ref=${encodeURIComponent(branch)}`,
    token,
    `read ${filePath}`
  );

  if (data?.type !== 'file' || !data.sha) return null;
  const content =
    data.encoding === 'base64' && data.content
      ? Buffer.from(data.content.replace(/\n/g, ''), 'base64').toString('utf-8')
      : (data.content ?? '');

  return { path: data.path ?? filePath, content, sha: data.sha };
}

export async function listRepoDirectoryFiles(
  token: string,
  owner: string,
  repo: string,
  dirPath: string,
  branch: string
): Promise<string[]> {
  const response = await fetchWithTimeout(
    `${repoBaseUrl(owner, repo)}/contents/${encodeRepoPath(dirPath)}?ref=${encodeURIComponent(branch)}`,
    { headers: githubHeaders(token) }
  );
  if (!response.ok) return [];

  const data: unknown = await response.json();
  if (!Array.isArray(data)) return [];

  return data
    .filter(
      (item): item is { type: string; path: string } =>
        Boolean(item) &&
        typeof item === 'object' &&
        (item as { type?: string }).type === 'file' &&
        typeof (item as { path?: string }).path === 'string'
    )
    .map((item) => item.path);
}

async function seedEmptyRepo(
  token: string,
  repoBase: string,
  branch: string,
  message: string,
  changes: RepoFileChange[]
): Promise<void> {
  for (const change of changes) {
    if (change.content === null) continue;
    await githubFetchJson(`${repoBase}/contents/${encodeRepoPath(change.path)}`, token, {
      method: 'PUT',
      body: JSON.stringify({
        message,
        branch,
        content: Buffer.from(change.content, 'utf-8').toString('base64'),
      }),
    });
  }
}

export interface CommitRepoChangesOptions {
  token: string;
  owner: string;
  repo: string;
  branch: string;
  message: string;
  changes: RepoFileChange[];
}

export async function commitRepoChanges(
  options: CommitRepoChangesOptions
): Promise<{ commitSha: string | null }> {
  const { token, owner, repo, branch, message, changes } = options;
  if (changes.length === 0) return { commitSha: null };

  const repoBase = repoBaseUrl(owner, repo);
  const refRes = await fetchWithTimeout(`${repoBase}/git/ref/heads/${encodeURIComponent(branch)}`, {
    headers: githubHeaders(token),
  });

  if (refRes.status === 404 || refRes.status === 409) {
    await seedEmptyRepo(token, repoBase, branch, message, changes);
    return { commitSha: null };
  }
  if (!refRes.ok) throw new Error(`Failed to resolve branch ${branch} (${refRes.status})`);

  const parentCommitSha = ((await refRes.json()) as { object: { sha: string } }).object.sha;
  const baseTreeSha = (
    await githubFetchJson<{ tree: { sha: string } }>(`${repoBase}/git/commits/${parentCommitSha}`, token)
  ).tree.sha;

  const treeEntries = await Promise.all(
    changes.map(async (change) => {
      if (change.content === null) {
        return { path: change.path, mode: '100644' as const, type: 'blob' as const, sha: null };
      }
      const blob = await githubFetchJson<{ sha: string }>(`${repoBase}/git/blobs`, token, {
        method: 'POST',
        body: JSON.stringify({ content: change.content, encoding: 'utf-8' }),
      });
      return { path: change.path, mode: '100644' as const, type: 'blob' as const, sha: blob.sha };
    })
  );

  const newTree = await githubFetchJson<{ sha: string }>(`${repoBase}/git/trees`, token, {
    method: 'POST',
    body: JSON.stringify({ base_tree: baseTreeSha, tree: treeEntries }),
  });

  const newCommit = await githubFetchJson<{ sha: string }>(`${repoBase}/git/commits`, token, {
    method: 'POST',
    body: JSON.stringify({ message, tree: newTree.sha, parents: [parentCommitSha] }),
  });

  await githubFetchJson(`${repoBase}/git/refs/heads/${encodeURIComponent(branch)}`, token, {
    method: 'PATCH',
    body: JSON.stringify({ sha: newCommit.sha }),
  });

  return { commitSha: newCommit.sha };
}
