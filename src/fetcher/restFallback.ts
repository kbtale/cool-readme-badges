import type { DeveloperProfile, RepositoryStats } from './types.js';
import { parseGithubData } from './parseGithubData.js';
import type { RawGithubResponse } from './types.js';

export interface RestUserPayload {
  login: string;
  followers: number;
  following: number;
  location: string | null;
  public_repos: number;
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
  archived: boolean;
  default_branch?: string;
  owner?: { login: string };
}

export interface RestEventPayload {
  type: string;
  created_at: string;
  repo?: { name: string };
  payload?: {
    commits?: Array<{ sha?: string }>;
    action?: string;
    pull_request?: { merged?: boolean };
  };
}

export interface RestFetchResult {
  profile: DeveloperProfile;
  source: 'rest' | 'graphql';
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

export function mapRestDataToProfile(
  user: RestUserPayload,
  repos: RestRepoPayload[],
  events: RestEventPayload[]
): DeveloperProfile {
  const ownedRepos = repos.filter((repo) => !repo.fork);
  const languageMap: Record<string, { size: number; color: string }> = {};
  let totalStars = 0;
  let totalForks = 0;

  const normalizedRepos: RepositoryStats[] = ownedRepos.map((repo) => {
    totalStars += repo.stargazers_count || 0;
    totalForks += repo.forks_count || 0;

    const langSize = Math.max(100, (repo.size || 1) * 1024);
    const repoLanguages = repo.language
      ? [
          {
            name: repo.language,
            color: LANGUAGE_COLORS[repo.language] ?? '#6e7681',
            size: langSize,
          },
        ]
      : [];

    if (repo.language) {
      const existing = languageMap[repo.language];
      if (existing) {
        existing.size += langSize;
      } else {
        languageMap[repo.language] = {
          size: langSize,
          color: LANGUAGE_COLORS[repo.language] ?? '#6e7681',
        };
      }
    }

    return {
      name: repo.name,
      stars: repo.stargazers_count || 0,
      forks: repo.forks_count || 0,
      diskUsage: repo.size || 0,
      primaryLanguage: repo.language,
      createdAt: repo.created_at,
      isArchived: Boolean(repo.archived),
      totalCommits: 0,
      collaboratorCount: 1,
      languages: repoLanguages,
    };
  });

  const commitTimes: string[] = [];
  const dailyMap = new Map<string, number>();
  const externalRepoMap = new Map<string, { nameWithOwner: string; owner: string; isFork: boolean }>();
  let mergedPrCount = 0;
  let reviewCount = 0;
  let closedIssueCount = 0;
  const lowerLogin = user.login.toLowerCase();

  for (const event of events) {
    const dayKey = event.created_at.slice(0, 10);
    dailyMap.set(dayKey, (dailyMap.get(dayKey) ?? 0) + 1);

    if (event.type === 'PushEvent') {
      const commitCount = Math.max(1, event.payload?.commits?.length ?? 1);
      for (let i = 0; i < commitCount; i++) {
        commitTimes.push(event.created_at);
      }
    } else if (event.type === 'PullRequestEvent' && event.payload?.pull_request?.merged) {
      mergedPrCount++;
    } else if (event.type === 'PullRequestReviewEvent') {
      reviewCount++;
    } else if (event.type === 'IssuesEvent' && event.payload?.action === 'closed') {
      closedIssueCount++;
    }

    if (event.repo?.name) {
      const [owner = ''] = event.repo.name.split('/');
      if (owner && owner.toLowerCase() !== lowerLogin) {
        const key = event.repo.name.toLowerCase();
        if (!externalRepoMap.has(key)) {
          externalRepoMap.set(key, {
            nameWithOwner: event.repo.name,
            owner,
            isFork: false,
          });
        }
      }
    }
  }

  const dailyContributions = [...dailyMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({
      date,
      count,
      weekday: new Date(`${date}T00:00:00Z`).getUTCDay(),
    }));

  return {
    username: user.login,
    totalCommits: commitTimes.length,
    totalPRs: mergedPrCount,
    totalMergedPRs: mergedPrCount,
    totalIssues: closedIssueCount,
    totalClosedIssues: closedIssueCount,
    totalReviews: reviewCount,
    totalContributions: events.length,
    repositoryCount: user.public_repos || ownedRepos.length,
    totalStars,
    totalForks,
    followers: user.followers || 0,
    following: user.following || 0,
    location: user.location,
    commitTimes,
    dailyContributions,
    latestIssues: [],
    contributedRepos: [...externalRepoMap.values()].map((item) => ({
      nameWithOwner: item.nameWithOwner,
      owner: item.owner,
      isFork: item.isFork,
      collaboratorCount: 1,
    })),
    languages: languageMap,
    repositories: normalizedRepos,
  };
}

const BROWSER_GRAPHQL_QUERY = `
  query GetUserData($login: String!) {
    user(login: $login) {
      followers { totalCount }
      following { totalCount }
      location
      contributionsCollection {
        totalCommitContributions
        totalIssueContributions
        totalPullRequestContributions
        totalPullRequestReviewContributions
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              contributionCount
              weekday
              date
            }
          }
        }
        commitContributionsByRepository {
          contributions(first: 100) {
            nodes { occurredAt }
          }
        }
      }
      pullRequests(first: 1) { totalCount }
      mergedPullRequests: pullRequests(states: MERGED) { totalCount }
      issues(first: 1) { totalCount }
      closedIssues: issues(states: CLOSED) { totalCount }
      latestIssues: issues(first: 10, orderBy: {field: CREATED_AT, direction: DESC}) {
        nodes { createdAt closedAt }
      }
      repositoriesContributedTo(first: 50, contributionTypes: [COMMIT, PULL_REQUEST, REPOSITORY, PULL_REQUEST_REVIEW]) {
        nodes {
          nameWithOwner
          isFork
          owner { login }
          mentionableUsers { totalCount }
        }
      }
      repositories(first: 100, ownerAffiliations: OWNER, isFork: false, orderBy: {field: STARGAZERS, direction: DESC}) {
        totalCount
        nodes {
          name
          stargazerCount
          forkCount
          diskUsage
          createdAt
          isArchived
          primaryLanguage { name }
          mentionableUsers { totalCount }
          defaultBranchRef {
            target {
              ... on Commit {
                history(first: 0) { totalCount }
              }
            }
          }
          languages(first: 10, orderBy: {field: SIZE, direction: DESC}) {
            edges {
              size
              node { name color }
            }
          }
        }
      }
    }
  }
`;

export async function fetchPublicGithubProfile(
  username: string,
  optionalToken?: string
): Promise<RestFetchResult> {
  const cleanUser = username.trim().replace(/^@/, '');
  if (!cleanUser) {
    throw new Error('Enter a GitHub username to fetch.');
  }

  if (optionalToken && optionalToken.trim()) {
    const response = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${optionalToken.trim()}`,
      },
      body: JSON.stringify({
        query: BROWSER_GRAPHQL_QUERY,
        variables: { login: cleanUser },
      }),
    });

    if (response.status === 401) {
      throw new Error('GitHub rejected the token (401 Unauthorized). Check your token scopes.');
    }
    if (!response.ok) {
      throw new Error(`GitHub GraphQL request failed (${response.status}).`);
    }

    const payload = (await response.json()) as {
      data?: RawGithubResponse;
      errors?: Array<{ message: string }>;
    };

    if (payload.errors && payload.errors.length > 0 && !payload.data?.user) {
      throw new Error(payload.errors[0]?.message ?? 'GitHub GraphQL error');
    }
    if (!payload.data) {
      throw new Error(`User "${cleanUser}" not found on GitHub`);
    }

    return {
      profile: parseGithubData(cleanUser, payload.data),
      source: 'graphql',
    };
  }

  const encoded = encodeURIComponent(cleanUser);
  const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };

  const userRes = await fetch(`https://api.github.com/users/${encoded}`, { headers });
  if (userRes.status === 404) {
    throw new Error(`User "${cleanUser}" not found on GitHub.`);
  }
  if (userRes.status === 403) {
    throw new Error('GitHub public REST rate limit reached (60 req/hr). Add an optional in-memory token or use a demo profile.');
  }
  if (!userRes.ok) {
    throw new Error(`GitHub API error (${userRes.status}).`);
  }

  const userPayload = (await userRes.json()) as RestUserPayload;

  const [reposRes, eventsRes] = await Promise.all([
    fetch(`https://api.github.com/users/${encoded}/repos?per_page=100&type=owner&sort=updated`, {
      headers,
    }),
    fetch(`https://api.github.com/users/${encoded}/events/public?per_page=100`, { headers }),
  ]);

  const reposPayload = reposRes.ok ? ((await reposRes.json()) as RestRepoPayload[]) : [];
  const eventsPayload = eventsRes.ok ? ((await eventsRes.json()) as RestEventPayload[]) : [];
  const profileRepo = reposPayload.find(
    (repo) => repo.name.toLowerCase() === userPayload.login.toLowerCase()
  );

  return {
    profile: mapRestDataToProfile(userPayload, reposPayload, eventsPayload),
    source: 'rest',
    hasProfileRepo: Boolean(profileRepo),
    profileRepoBranch: profileRepo?.default_branch || 'main',
    limitedDataNote:
      'Public REST preview uses recent public events and owned repos. Add an optional in-memory GraphQL token for full 365-day streaks, PR reviews, and commit-hour accuracy.',
  };
}
