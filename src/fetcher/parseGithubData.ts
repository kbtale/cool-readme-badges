import type {
  RawGithubResponse,
  DeveloperProfile,
  RepositoryStats,
  LanguageStats,
  DailyContribution,
} from './types.js';

function isDefined<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined;
}

export function parseGithubData(username: string, rawData: RawGithubResponse): DeveloperProfile {
  const user = rawData?.user;
  if (!user) {
    throw new Error(`User "${username}" not found on GitHub`);
  }

  const { location, followers, following, contributionsCollection, pullRequests, issues, repositories } = user;

  const commitTimes: string[] = (contributionsCollection.commitContributionsByRepository || [])
    .filter(isDefined)
    .flatMap((repo) =>
      (repo.contributions?.nodes || []).filter(isDefined).map((node) => node.occurredAt)
    );

  const dailyContributions: DailyContribution[] = (
    contributionsCollection.contributionCalendar.weeks || []
  ).flatMap((week) =>
    (week.contributionDays || []).map((day) => ({
      date: day.date,
      count: day.contributionCount,
      weekday: day.weekday,
    }))
  );

  const normalizedRepos: RepositoryStats[] = (repositories.nodes || [])
    .filter(isDefined)
    .map((repo) => {
      const langs: LanguageStats[] = (repo.languages?.edges || [])
        .filter(isDefined)
        .map((edge) => ({
          name: edge.node.name,
          color: edge.node.color,
          size: edge.size,
        }));

      const totalCommits = repo.defaultBranchRef?.target?.history?.totalCount || 0;
      const topics = (repo.repositoryTopics?.nodes || [])
        .filter(isDefined)
        .map((entry) => entry.topic.name.toLowerCase())
        .filter(Boolean);

      return {
        name: repo.name,
        stars: repo.stargazerCount,
        forks: repo.forkCount,
        diskUsage: repo.diskUsage,
        primaryLanguage: repo.primaryLanguage?.name || null,
        createdAt: repo.createdAt,
        pushedAt: repo.pushedAt ?? null,
        homepage: repo.homepageUrl?.trim() || null,
        licenseSpdxId: repo.licenseInfo?.spdxId ?? null,
        topics,
        isTemplate: Boolean(repo.isTemplate),
        hasDiscussions: Boolean(repo.hasDiscussionsEnabled),
        isArchived: repo.isArchived,
        totalCommits,
        collaboratorCount: repo.mentionableUsers?.totalCount || 0,
        languages: langs,
      };
    });

  const languageMap: Record<string, { size: number; color: string }> = {};
  let totalStars = 0;
  let totalForks = 0;

  for (const repo of normalizedRepos) {
    totalStars += repo.stars || 0;
    totalForks += repo.forks || 0;

    for (const lang of repo.languages) {
      if (!languageMap[lang.name]) {
        languageMap[lang.name] = { size: 0, color: lang.color };
      }
      const current = languageMap[lang.name];
      if (current) {
        current.size += lang.size;
      }
    }
  }

  return {
    username,
    accountCreatedAt: user.createdAt ?? null,
    publicGists: user.gists?.totalCount ?? 0,
    starredCount: user.starredRepositories?.totalCount ?? 0,
    totalCommits: contributionsCollection.totalCommitContributions || 0,
    totalPRs: pullRequests.totalCount || 0,
    totalMergedPRs: user.mergedPullRequests?.totalCount || 0,
    totalIssues: issues.totalCount || 0,
    totalClosedIssues: user.closedIssues?.totalCount || 0,
    totalReviews: contributionsCollection.totalPullRequestReviewContributions || 0,
    totalContributions: contributionsCollection.contributionCalendar.totalContributions || 0,
    repositoryCount: repositories.totalCount || 0,
    totalStars,
    totalForks,
    followers: followers.totalCount || 0,
    following: following.totalCount || 0,
    location: location || null,
    commitTimes,
    dailyContributions,
    latestIssues: (user.latestIssues?.nodes || [])
      .filter(isDefined)
      .map((node) => ({
        createdAt: node.createdAt,
        closedAt: node.closedAt,
      })),
    contributedRepos: (user.repositoriesContributedTo?.nodes || [])
      .filter(isDefined)
      .map((node) => ({
        nameWithOwner: node.nameWithOwner,
        isFork: node.isFork,
        owner: node.owner?.login || '',
        collaboratorCount: node.mentionableUsers?.totalCount || 0,
      })),
    languages: languageMap,
    repositories: normalizedRepos,
  };
}
