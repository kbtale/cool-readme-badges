import type {
  RawGithubResponse,
  DeveloperProfile,
  RepositoryStats,
  LanguageStats,
  DailyContribution,
} from './types.js';

type RawUser = NonNullable<RawGithubResponse['user']>;
type RawRepoNode = NonNullable<RawUser['repositories']['nodes'][number]>;

function isDefined<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined;
}

function extractRepoCounts(repo: RawRepoNode) {
  return {
    totalCommits: repo.defaultBranchRef?.target?.history?.totalCount ?? 0,
    collaboratorCount: repo.mentionableUsers?.totalCount ?? 0,
  };
}

function nonEmptyOrNull(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : null;
}

function extractRepoOptionalMeta(repo: RawRepoNode) {
  return {
    primaryLanguage: repo.primaryLanguage?.name ?? null,
    pushedAt: repo.pushedAt ?? null,
    homepage: nonEmptyOrNull(repo.homepageUrl),
    licenseSpdxId: repo.licenseInfo?.spdxId ?? null,
    ...extractRepoCounts(repo),
  };
}

function mapRepoNode(repo: RawRepoNode): RepositoryStats {
  const languages: LanguageStats[] = (repo.languages?.edges ?? [])
    .filter(isDefined)
    .map((edge) => ({ name: edge.node.name, color: edge.node.color, size: edge.size }));

  const topics = (repo.repositoryTopics?.nodes ?? [])
    .filter(isDefined)
    .map((entry) => entry.topic.name.toLowerCase())
    .filter(Boolean);

  return {
    name: repo.name,
    stars: repo.stargazerCount,
    forks: repo.forkCount,
    diskUsage: repo.diskUsage,
    createdAt: repo.createdAt,
    topics,
    isTemplate: Boolean(repo.isTemplate),
    hasDiscussions: Boolean(repo.hasDiscussionsEnabled),
    isArchived: repo.isArchived,
    languages,
    ...extractRepoOptionalMeta(repo),
  };
}

function aggregateRepoMetrics(repos: RepositoryStats[]) {
  const languages: Record<string, { size: number; color: string }> = {};
  let totalStars = 0;
  let totalForks = 0;

  for (const repo of repos) {
    totalStars += repo.stars;
    totalForks += repo.forks;
    for (const lang of repo.languages) {
      const current = languages[lang.name];
      languages[lang.name] = current
        ? { size: current.size + lang.size, color: current.color }
        : { size: lang.size, color: lang.color };
    }
  }
  return { languages, totalStars, totalForks };
}

function extractActivity(user: RawUser) {
  const cc = user.contributionsCollection;
  const commitTimes = cc.commitContributionsByRepository
    .filter(isDefined)
    .flatMap((repo) => repo.contributions.nodes.filter(isDefined).map((node) => node.occurredAt));

  const dailyContributions: DailyContribution[] = cc.contributionCalendar.weeks.flatMap((week) =>
    week.contributionDays.map((day) => ({
      date: day.date,
      count: day.contributionCount,
      weekday: day.weekday,
    }))
  );

  const latestIssues = user.latestIssues.nodes
    .filter(isDefined)
    .map((node) => ({ createdAt: node.createdAt, closedAt: node.closedAt }));

  const contributedRepos = user.repositoriesContributedTo.nodes.filter(isDefined).map((node) => ({
    nameWithOwner: node.nameWithOwner,
    isFork: node.isFork,
    owner: node.owner?.login ?? '',
    collaboratorCount: node.mentionableUsers?.totalCount ?? 0,
  }));

  return { commitTimes, dailyContributions, latestIssues, contributedRepos };
}

export function parseGithubData(username: string, rawData: RawGithubResponse): DeveloperProfile {
  const user = rawData.user;
  if (!user) throw new Error(`User "${username}" not found on GitHub`);

  const repositories = user.repositories.nodes.filter(isDefined).map(mapRepoNode);
  const { languages, totalStars, totalForks } = aggregateRepoMetrics(repositories);
  const activity = extractActivity(user);
  const cc = user.contributionsCollection;

  return {
    username,
    accountCreatedAt: user.createdAt ?? null,
    publicGists: user.gists?.totalCount ?? 0,
    starredCount: user.starredRepositories?.totalCount ?? 0,
    totalCommits: cc.totalCommitContributions,
    totalPRs: user.pullRequests.totalCount,
    totalMergedPRs: user.mergedPullRequests.totalCount,
    totalIssues: user.issues.totalCount,
    totalClosedIssues: user.closedIssues.totalCount,
    totalReviews: cc.totalPullRequestReviewContributions,
    totalContributions: cc.contributionCalendar.totalContributions,
    repositoryCount: user.repositories.totalCount,
    totalStars,
    totalForks,
    followers: user.followers.totalCount,
    following: user.following.totalCount,
    location: nonEmptyOrNull(user.location),
    ...activity,
    languages,
    repositories,
  };
}
