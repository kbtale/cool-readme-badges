import type { DeveloperProfile, RepositoryStats } from './types.js';
import { fetchUserData, fetchWithTimeout, parseGithubData } from './index.js';

export interface RestUserPayload {
  login: string;
  followers: number;
  following: number;
  location: string | null;
  public_repos: number;
  public_gists?: number;
  created_at?: string;
}

export interface RestRepoPayload {
  name: string;
  full_name: string;
  fork: boolean;
  stargazers_count: number;
  forks_count: number;
  size: number;
  language: string | null;
  created_at: string;
  pushed_at?: string | null;
  homepage?: string | null;
  license?: { spdx_id?: string | null } | null;
  topics?: string[];
  has_pages?: boolean;
  is_template?: boolean;
  has_discussions?: boolean;
  open_issues_count?: number;
  archived: boolean;
  default_branch?: string;
  owner?: { login: string };
}

export interface RestEventPayload {
  type: string;
  created_at: string;
  repo?: { name: string };
  payload?: {
    commits?: { sha?: string }[];
    action?: string;
    pull_request?: { merged?: boolean };
  };
}

export interface RestExtras {
  starredCount?: number;
  searchMergedPRs?: number | null;
  searchClosedIssues?: number | null;
  searchReviewedPRs?: number | null;
}

export interface RestFetchResult {
  profile: DeveloperProfile;
  source: 'rest' | 'graphql';
  via?: 'public-rest' | 'token' | 'github-app';
  limitedDataNote?: string;
  hasProfileRepo?: boolean;
  profileRepoBranch?: string;
}

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Python: '#3572A5',
  Rust: '#dea584',
  Go: '#00ADD8',
  Java: '#b07219',
  'C++': '#f34b7d',
  C: '#555555',
  'C#': '#178600',
  Ruby: '#701516',
  PHP: '#4F5D95',
  Swift: '#F05138',
  Kotlin: '#A97BFF',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Shell: '#89e051',
  Markdown: '#083fa1',
};

export function parseLinkHeaderLastPage(linkHeader: string | null): number | null {
  const match = linkHeader?.match(/[?&]page=(\d+)>;\s*rel="last"/i);
  if (!match?.[1]) return null;
  const parsed = Number.parseInt(match[1], 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function addLanguageBytes(
  languageMap: Record<string, { size: number; color: string }>,
  language: string | null,
  langSize: number
): { name: string; color: string; size: number }[] {
  if (!language) return [];
  const color = LANGUAGE_COLORS[language] ?? '#6e7681';
  const existing = languageMap[language];
  languageMap[language] = existing
    ? { size: existing.size + langSize, color: existing.color }
    : { size: langSize, color };
  return [{ name: language, color, size: langSize }];
}

function nonEmptyOrNull(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : null;
}

function cleanLicense(spdx: string | null | undefined): string | null {
  const trimmed = nonEmptyOrNull(spdx);
  return trimmed && trimmed !== 'NOASSERTION' ? trimmed : null;
}

function mapOwnedRepo(
  repo: RestRepoPayload,
  languageMap: Record<string, { size: number; color: string }>
): RepositoryStats {
  const langSize = Math.max(100, Math.max(1, repo.size) * 1024);
  return {
    name: repo.name,
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    diskUsage: repo.size,
    primaryLanguage: repo.language,
    createdAt: repo.created_at,
    pushedAt: repo.pushed_at ?? null,
    homepage: nonEmptyOrNull(repo.homepage),
    licenseSpdxId: cleanLicense(repo.license?.spdx_id),
    topics: (repo.topics ?? []).map((topic) => topic.toLowerCase()).filter(Boolean),
    hasPages: Boolean(repo.has_pages),
    isTemplate: Boolean(repo.is_template),
    hasDiscussions: Boolean(repo.has_discussions),
    openIssuesCount: repo.open_issues_count ?? 0,
    isArchived: repo.archived,
    totalCommits: 0,
    collaboratorCount: 1,
    languages: addLanguageBytes(languageMap, repo.language, langSize),
  };
}

function recordExternalRepo(
  externalRepos: Map<string, { nameWithOwner: string; owner: string; isFork: boolean }>,
  repoName: string | undefined,
  lowerLogin: string
): void {
  const owner = repoName?.split('/')[0] ?? '';
  if (!repoName || !owner || owner.toLowerCase() === lowerLogin) return;
  const key = repoName.toLowerCase();
  if (!externalRepos.has(key)) {
    externalRepos.set(key, { nameWithOwner: repoName, owner, isFork: false });
  }
}

function pushCommitTimestamps(event: RestEventPayload, commitTimes: string[]): void {
  const commits = event.payload?.commits;
  const count = commits && commits.length > 0 ? commits.length : 1;
  for (let i = 0; i < count; i++) commitTimes.push(event.created_at);
}

function tallyEvent(
  event: RestEventPayload,
  counts: { commitTimes: string[]; mergedPRs: number; reviews: number; closedIssues: number }
): void {
  if (event.type === 'PushEvent') {
    pushCommitTimestamps(event, counts.commitTimes);
    return;
  }
  if (event.type === 'PullRequestReviewEvent') {
    counts.reviews++;
    return;
  }
  const payload = event.payload;
  if (!payload) return;
  if (event.type === 'PullRequestEvent' && payload.pull_request?.merged) counts.mergedPRs++;
  if (event.type === 'IssuesEvent' && payload.action === 'closed') counts.closedIssues++;
}

function summarizeEvents(events: RestEventPayload[], lowerLogin: string) {
  const counts = { commitTimes: [] as string[], mergedPRs: 0, reviews: 0, closedIssues: 0 };
  const dailyMap = new Map<string, number>();
  const externalRepos = new Map<string, { nameWithOwner: string; owner: string; isFork: boolean }>();

  for (const event of events) {
    const dayKey = event.created_at.slice(0, 10);
    dailyMap.set(dayKey, (dailyMap.get(dayKey) ?? 0) + 1);
    recordExternalRepo(externalRepos, event.repo?.name, lowerLogin);
    tallyEvent(event, counts);
  }

  return { ...counts, dailyMap, externalRepos };
}

export function mapRestDataToProfile(
  user: RestUserPayload,
  repos: RestRepoPayload[],
  events: RestEventPayload[],
  extras: RestExtras = {}
): DeveloperProfile {
  const ownedRepos = repos.filter((repo) => !repo.fork);
  const languageMap: Record<string, { size: number; color: string }> = {};
  const normalizedRepos = ownedRepos.map((repo) => mapOwnedRepo(repo, languageMap));
  const totalStars = normalizedRepos.reduce((sum, r) => sum + r.stars, 0);
  const totalForks = normalizedRepos.reduce((sum, r) => sum + r.forks, 0);

  const summary = summarizeEvents(events, user.login.toLowerCase());
  const pickMax = (extra: number | null | undefined, fromEvents: number) =>
    typeof extra === 'number' ? Math.max(extra, fromEvents) : fromEvents;

  const totalMergedPRs = pickMax(extras.searchMergedPRs, summary.mergedPRs);
  const totalClosedIssues = pickMax(extras.searchClosedIssues, summary.closedIssues);
  const totalReviews = pickMax(extras.searchReviewedPRs, summary.reviews);

  const dailyContributions = [...summary.dailyMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({
      date,
      count,
      weekday: new Date(`${date}T00:00:00Z`).getUTCDay(),
    }));

  return {
    username: user.login,
    accountCreatedAt: user.created_at ?? null,
    publicGists: user.public_gists ?? 0,
    starredCount: extras.starredCount ?? 0,
    totalCommits: summary.commitTimes.length,
    totalPRs: totalMergedPRs,
    totalMergedPRs,
    totalIssues: totalClosedIssues,
    totalClosedIssues,
    totalReviews,
    totalContributions: events.length,
    repositoryCount:
      repos.length < 100 && repos.length > 0
        ? ownedRepos.length
        : Math.max(ownedRepos.length, user.public_repos || 0),
    totalStars,
    totalForks,
    followers: user.followers || 0,
    following: user.following || 0,
    location: user.location,
    commitTimes: summary.commitTimes,
    dailyContributions,
    latestIssues: [],
    contributedRepos: [...summary.externalRepos.values()].map((item) => ({
      ...item,
      collaboratorCount: 1,
    })),
    languages: languageMap,
    repositories: normalizedRepos,
  };
}

async function fetchSearchCount(query: string, headers: Record<string, string>): Promise<number | null> {
  try {
    const res = await fetchWithTimeout(
      `https://api.github.com/search/issues?q=${encodeURIComponent(query)}&per_page=1`,
      { headers }
    );
    if (!res.ok) return null;
    const payload = (await res.json()) as { total_count?: number };
    return typeof payload.total_count === 'number' ? payload.total_count : null;
  } catch {
    return null;
  }
}

async function fetchStarredCount(encodedUser: string, headers: Record<string, string>): Promise<number> {
  try {
    const res = await fetchWithTimeout(
      `https://api.github.com/users/${encodedUser}/starred?per_page=1`,
      { headers }
    );
    if (!res.ok) return 0;
    const fromLink = parseLinkHeaderLastPage(res.headers.get('link'));
    if (fromLink !== null) return fromLink;
    const items = (await res.json()) as unknown;
    return Array.isArray(items) ? items.length : 0;
  } catch {
    return 0;
  }
}

async function fetchRestUser(cleanUser: string, headers: Record<string, string>): Promise<RestUserPayload> {
  const userRes = await fetchWithTimeout(`https://api.github.com/users/${encodeURIComponent(cleanUser)}`, { headers });
  if (userRes.status === 404) throw new Error(`User "${cleanUser}" not found on GitHub.`);
  if (userRes.status === 403) {
    throw new Error('GitHub public REST rate limit reached (60 req/hr). Connect the GitHub App or add an in-memory token.');
  }
  if (!userRes.ok) throw new Error(`GitHub API error (${userRes.status}).`);
  return (await userRes.json()) as RestUserPayload;
}

export async function fetchPublicGithubProfile(
  username: string,
  optionalToken?: string
): Promise<RestFetchResult> {
  const cleanUser = username.trim().replace(/^@/, '');
  if (!cleanUser) throw new Error('Enter a GitHub username to fetch.');

  if (optionalToken?.trim()) {
    const rawData = await fetchUserData(optionalToken.trim(), cleanUser);
    return { profile: parseGithubData(cleanUser, rawData), source: 'graphql', via: 'token' };
  }

  const encoded = encodeURIComponent(cleanUser);
  const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };
  const userPayload = await fetchRestUser(cleanUser, headers);
  const [reposRes, eventsRes, starredCount, searchMergedPRs, searchClosedIssues, searchReviewedPRs] =
    await Promise.all([
      fetchWithTimeout(`https://api.github.com/users/${encoded}/repos?per_page=100&type=owner&sort=updated`, { headers }),
      fetchWithTimeout(`https://api.github.com/users/${encoded}/events/public?per_page=100`, { headers }),
      fetchStarredCount(encoded, headers),
      fetchSearchCount(`author:${cleanUser} type:pr is:merged`, headers),
      fetchSearchCount(`author:${cleanUser} type:issue is:closed`, headers),
      fetchSearchCount(`reviewed-by:${cleanUser} type:pr`, headers),
    ]);

  const reposPayload = reposRes.ok ? ((await reposRes.json()) as RestRepoPayload[]) : [];
  const eventsPayload = eventsRes.ok ? ((await eventsRes.json()) as RestEventPayload[]) : [];
  const profileRepo = reposPayload.find(
    (repo) => repo.name.toLowerCase() === userPayload.login.toLowerCase()
  );

  return {
    profile: mapRestDataToProfile(userPayload, reposPayload, eventsPayload, {
      starredCount,
      searchMergedPRs,
      searchClosedIssues,
      searchReviewedPRs,
    }),
    source: 'rest',
    via: 'public-rest',
    hasProfileRepo: Boolean(profileRepo),
    profileRepoBranch: nonEmptyOrNull(profileRepo?.default_branch) ?? 'main',
    limitedDataNote:
      'Quick preview checks 18 of 30 badges right away (plus 9 from recent public activity). Necromancer, Team Player, and Solo Artist require the GitHub App or a personal token.',
  };
}
