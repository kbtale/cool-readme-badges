const GITHUB_API_BASE = 'https://api.github.com';

export interface GithubInstallationSummary {
  id: number;
  account: {
    login: string;
    type: string;
  };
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

function githubHeaders(token: string): Record<string, string> {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'cool-readme-badges-app',
  };
}

async function githubFetchJson<T>(
  url: string,
  token: string,
  init: RequestInit = {}
): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      ...githubHeaders(token),
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init.headers as Record<string, string> | undefined),
    },
  });

  if (!response.ok) {
    const bodyText = await response.text().catch(() => '');
    throw new Error(`GitHub API ${response.status} on ${url}: ${bodyText.slice(0, 240)}`);
  }

  return (await response.json()) as T;
}

export async function listAppInstallations(appJwt: string): Promise<GithubInstallationSummary[]> {
  const results: GithubInstallationSummary[] = [];
  let page = 1;

  while (page <= 20) {
    const batch = await githubFetchJson<GithubInstallationSummary[]>(
      `${GITHUB_API_BASE}/app/installations?per_page=100&page=${page}`,
      appJwt
    );
    results.push(...batch);
    if (batch.length < 100) {
      break;
    }
    page += 1;
  }

  return results;
}

export async function getAppInstallation(
  appJwt: string,
  installationId: number
): Promise<GithubInstallationSummary | null> {
  const response = await fetch(`${GITHUB_API_BASE}/app/installations/${installationId}`, {
    headers: githubHeaders(appJwt),
  });
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    const bodyText = await response.text().catch(() => '');
    throw new Error(`GitHub API ${response.status} on installation lookup: ${bodyText.slice(0, 200)}`);
  }
  return (await response.json()) as GithubInstallationSummary;
}

export async function createInstallationToken(
  appJwt: string,
  installationId: number
): Promise<string> {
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
  const response = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code,
    }),
  });

  if (!response.ok) {
    throw new Error(`GitHub OAuth token exchange failed (${response.status})`);
  }

  const payload = (await response.json()) as { access_token?: string; error_description?: string };
  if (!payload.access_token) {
    throw new Error(payload.error_description ?? 'GitHub OAuth returned no access token');
  }

  return payload.access_token;
}

export async function getAuthenticatedUser(userToken: string): Promise<{ login: string }> {
  return githubFetchJson<{ login: string }>(`${GITHUB_API_BASE}/user`, userToken);
}

export async function listUserInstallations(
  userToken: string
): Promise<GithubInstallationSummary[]> {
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
  const response = await fetch(
    `${GITHUB_API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
    { headers: githubHeaders(token) }
  );

  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Failed to fetch repo ${owner}/${repo} (${response.status})`);
  }

  const data = (await response.json()) as {
    name: string;
    full_name: string;
    default_branch: string;
    private: boolean;
  };

  return {
    name: data.name,
    fullName: data.full_name,
    defaultBranch: data.default_branch || 'main',
    private: Boolean(data.private),
  };
}

export async function getRepoFile(
  token: string,
  owner: string,
  repo: string,
  filePath: string,
  branch: string
): Promise<GithubRepoFile | null> {
  const encodedPath = filePath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  const response = await fetch(
    `${GITHUB_API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodedPath}?ref=${encodeURIComponent(branch)}`,
    { headers: githubHeaders(token) }
  );

  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Failed to read ${filePath} (${response.status})`);
  }

  const data = (await response.json()) as {
    type?: string;
    content?: string;
    encoding?: string;
    sha?: string;
    path?: string;
  };

  if (data.type !== 'file' || !data.sha) {
    return null;
  }

  const content =
    data.encoding === 'base64' && data.content
      ? Buffer.from(data.content.replace(/\n/g, ''), 'base64').toString('utf-8')
      : (data.content ?? '');

  return {
    path: data.path ?? filePath,
    content,
    sha: data.sha,
  };
}

export async function listRepoDirectoryFiles(
  token: string,
  owner: string,
  repo: string,
  dirPath: string,
  branch: string
): Promise<string[]> {
  const encodedPath = dirPath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  const response = await fetch(
    `${GITHUB_API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodedPath}?ref=${encodeURIComponent(branch)}`,
    { headers: githubHeaders(token) }
  );

  if (response.status === 404) {
    return [];
  }
  if (!response.ok) {
    return [];
  }

  const data = (await response.json()) as unknown;
  if (!Array.isArray(data)) {
    return [];
  }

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

async function putFileViaContentsApi(
  token: string,
  owner: string,
  repo: string,
  branch: string,
  message: string,
  filePath: string,
  content: string
): Promise<void> {
  const encodedPath = filePath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  await githubFetchJson(
    `${GITHUB_API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodedPath}`,
    token,
    {
      method: 'PUT',
      body: JSON.stringify({
        message,
        branch,
        content: Buffer.from(content, 'utf-8').toString('base64'),
      }),
    }
  );
}

export async function commitRepoChanges(
  token: string,
  owner: string,
  repo: string,
  branch: string,
  message: string,
  changes: RepoFileChange[]
): Promise<{ commitSha: string | null }> {
  if (changes.length === 0) {
    return { commitSha: null };
  }

  const repoBase = `${GITHUB_API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  const refRes = await fetch(`${repoBase}/git/ref/heads/${encodeURIComponent(branch)}`, {
    headers: githubHeaders(token),
  });

  if (refRes.status === 404 || refRes.status === 409) {
    for (const change of changes) {
      if (change.content !== null) {
        await putFileViaContentsApi(token, owner, repo, branch, message, change.path, change.content);
      }
    }
    return { commitSha: null };
  }

  if (!refRes.ok) {
    throw new Error(`Failed to resolve branch ${branch} (${refRes.status})`);
  }

  const refData = (await refRes.json()) as { object: { sha: string } };
  const parentCommitSha = refData.object.sha;

  const commitData = await githubFetchJson<{ tree: { sha: string } }>(
    `${repoBase}/git/commits/${parentCommitSha}`,
    token
  );
  const baseTreeSha = commitData.tree.sha;

  const treeEntries: Array<{
    path: string;
    mode: '100644';
    type: 'blob';
    sha: string | null;
  }> = [];

  for (const change of changes) {
    if (change.content === null) {
      treeEntries.push({
        path: change.path,
        mode: '100644',
        type: 'blob',
        sha: null,
      });
    } else {
      const blob = await githubFetchJson<{ sha: string }>(`${repoBase}/git/blobs`, token, {
        method: 'POST',
        body: JSON.stringify({
          content: change.content,
          encoding: 'utf-8',
        }),
      });
      treeEntries.push({
        path: change.path,
        mode: '100644',
        type: 'blob',
        sha: blob.sha,
      });
    }
  }

  const newTree = await githubFetchJson<{ sha: string }>(`${repoBase}/git/trees`, token, {
    method: 'POST',
    body: JSON.stringify({
      base_tree: baseTreeSha,
      tree: treeEntries,
    }),
  });

  const newCommit = await githubFetchJson<{ sha: string }>(`${repoBase}/git/commits`, token, {
    method: 'POST',
    body: JSON.stringify({
      message,
      tree: newTree.sha,
      parents: [parentCommitSha],
    }),
  });

  await githubFetchJson(`${repoBase}/git/refs/heads/${encodeURIComponent(branch)}`, token, {
    method: 'PATCH',
    body: JSON.stringify({ sha: newCommit.sha }),
  });

  return { commitSha: newCommit.sha };
}
