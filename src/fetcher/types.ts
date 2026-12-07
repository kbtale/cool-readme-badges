export interface GithubLanguage {
  name: string;
  color: string;
}

export interface LanguageStats {
  name: string;
  color: string;
  size: number;
}

export interface RepositoryStats {
  name: string;
  stars: number;
  forks: number;
  diskUsage: number;
  primaryLanguage: string | null;
  createdAt: string;
  pushedAt?: string | null;
  homepage?: string | null;
  licenseSpdxId?: string | null;
  topics?: string[];
  hasPages?: boolean;
  isTemplate?: boolean;
  hasDiscussions?: boolean;
  openIssuesCount?: number;
  isArchived: boolean;
  totalCommits: number;
  collaboratorCount: number;
  languages: LanguageStats[];
}

export interface DailyContribution {
  date: string;
  count: number;
  weekday: number;
}

export interface ContributedRepoStats {
  nameWithOwner?: string;
  isFork: boolean;
  owner: string;
  collaboratorCount: number;
}

export interface DeveloperProfile {
  username: string;
  accountCreatedAt?: string | null;
  publicGists?: number;
  starredCount?: number;
  totalCommits: number;
  totalPRs: number;
  totalMergedPRs: number;
  totalIssues: number;
  totalClosedIssues: number;
  totalReviews: number;
  totalContributions: number;
  repositoryCount: number;
  totalStars: number;
  totalForks: number;
  followers: number;
  following: number;
  location: string | null;
  commitTimes: string[];
  dailyContributions: DailyContribution[];
  latestIssues: { createdAt: string; closedAt: string | null }[];
  contributedRepos: ContributedRepoStats[];
  languages: Record<string, { size: number; color: string }>;
  repositories: RepositoryStats[];
}

export interface RawGithubResponse {
  user: {
    createdAt?: string | null;
    followers: { totalCount: number };
    following: { totalCount: number };
    gists?: { totalCount: number } | null;
    starredRepositories?: { totalCount: number } | null;
    location: string | null;
    contributionsCollection: {
      totalCommitContributions: number;
      totalIssueContributions: number;
      totalPullRequestContributions: number;
      totalPullRequestReviewContributions: number;
      contributionCalendar: {
        totalContributions: number;
        weeks: {
          contributionDays: {
            contributionCount: number;
            weekday: number;
            date: string;
          }[];
        }[];
      };
      commitContributionsByRepository: ({
        contributions: {
          nodes: ({
            occurredAt: string;
          } | null)[];
        };
      } | null)[];
    };
    pullRequests: {
      totalCount: number;
    };
    mergedPullRequests: {
      totalCount: number;
    };
    issues: {
      totalCount: number;
    };
    closedIssues: {
      totalCount: number;
    };
    latestIssues: {
      nodes: ({
        createdAt: string;
        closedAt: string | null;
      } | null)[];
    };
    repositoriesContributedTo: {
      nodes: ({
        nameWithOwner: string;
        isFork: boolean;
        owner: {
          login: string;
        } | null;
        mentionableUsers: {
          totalCount: number;
        } | null;
      } | null)[];
    };
    repositories: {
      totalCount: number;
      nodes: ({
        name: string;
        stargazerCount: number;
        forkCount: number;
        diskUsage: number;
        primaryLanguage: {
          name: string;
        } | null;
        createdAt: string;
        pushedAt?: string | null;
        homepageUrl?: string | null;
        licenseInfo?: {
          spdxId?: string | null;
        } | null;
        repositoryTopics?: {
          nodes: ({
            topic: {
              name: string;
            };
          } | null)[];
        } | null;
        isTemplate?: boolean;
        hasDiscussionsEnabled?: boolean;
        isArchived: boolean;
        mentionableUsers: {
          totalCount: number;
        } | null;
        defaultBranchRef: {
          target: {
            history?: {
              totalCount: number;
            };
          } | null;
        } | null;
        languages: {
          edges: ({
            size: number;
            node: GithubLanguage;
          } | null)[];
        } | null;
      } | null)[];
    };
  } | null;
}
