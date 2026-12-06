import type { DeveloperProfile } from '../fetcher/types.js';
import type { BadgeEvaluation } from './types.js';
import { buildProgress, computeTierScore, formatCompactNumber, resolveTier } from './tiers.js';

export interface CollaborationBadgeResult {
  mergeMaster: boolean;
  hawkEye: boolean;
  bugHunter: boolean;
  necromancer: boolean;
  teamPlayer: boolean;
  explorer: boolean;
  stargazer: boolean;
}

const MERGE_MASTER_THRESHOLDS = [50, 125, 300, 750, 1500] as const;
const HAWK_EYE_THRESHOLDS = [50, 125, 300, 750, 1500] as const;
const BUG_HUNTER_THRESHOLDS = [50, 125, 300, 750, 1500] as const;
const NECROMANCER_THRESHOLDS = [365, 540, 730, 1095, 1825] as const;
const TEAM_PLAYER_THRESHOLDS = [10, 20, 40, 75, 150] as const;
const EXPLORER_THRESHOLDS = [10, 20, 35, 60, 100] as const;
const STARGAZER_THRESHOLDS = [100, 250, 600, 1500, 3000] as const;

interface CollaborationMetrics {
  totalMergedPRs: number;
  totalReviews: number;
  totalClosedIssues: number;
  oldestResolvedIssueDays: number;
  maxTeamSize: number;
  externalRepoCount: number;
  starredCount: number;
}

function measureCollaborationMetrics(profile: DeveloperProfile): CollaborationMetrics {
  const {
    totalMergedPRs,
    totalReviews,
    totalClosedIssues,
    latestIssues,
    contributedRepos,
  } = profile;

  let oldestResolvedIssueDays = 0;

  for (const issue of latestIssues) {
    if (issue.closedAt) {
      const createdMs = new Date(issue.createdAt).getTime();
      const closedMs = new Date(issue.closedAt).getTime();
      if (Number.isNaN(createdMs) || Number.isNaN(closedMs)) {
        continue;
      }
      const diffDays = (closedMs - createdMs) / (1000 * 60 * 60 * 24);
      if (diffDays > oldestResolvedIssueDays) {
        oldestResolvedIssueDays = diffDays;
      }
    }
  }

  let maxTeamSize = 0;
  const uniqueExternalRepos = new Set<string>();
  const normalizedUsername = profile.username.toLowerCase();

  for (const repo of contributedRepos) {
    if (repo.collaboratorCount > maxTeamSize) {
      maxTeamSize = repo.collaboratorCount;
    }

    const isExternal = repo.isFork || repo.owner.toLowerCase() !== normalizedUsername;
    if (isExternal) {
      const repoKey = (repo.nameWithOwner || repo.owner).toLowerCase();
      if (repoKey) {
        uniqueExternalRepos.add(repoKey);
      }
    }
  }

  return {
    totalMergedPRs,
    totalReviews,
    totalClosedIssues,
    oldestResolvedIssueDays: Math.floor(oldestResolvedIssueDays),
    maxTeamSize,
    externalRepoCount: uniqueExternalRepos.size,
    starredCount: profile.starredCount ?? 0,
  };
}

export function evaluateCollaborationBadges(profile: DeveloperProfile): BadgeEvaluation[] {
  const metrics = measureCollaborationMetrics(profile);

  const mergeMasterTier = resolveTier(metrics.totalMergedPRs, MERGE_MASTER_THRESHOLDS);
  const mergeMasterProgress = buildProgress(metrics.totalMergedPRs, MERGE_MASTER_THRESHOLDS);

  const hawkEyeTier = resolveTier(metrics.totalReviews, HAWK_EYE_THRESHOLDS);
  const hawkEyeProgress = buildProgress(metrics.totalReviews, HAWK_EYE_THRESHOLDS);

  const bugHunterTier = resolveTier(metrics.totalClosedIssues, BUG_HUNTER_THRESHOLDS);
  const bugHunterProgress = buildProgress(metrics.totalClosedIssues, BUG_HUNTER_THRESHOLDS);

  const necromancerTier = resolveTier(metrics.oldestResolvedIssueDays, NECROMANCER_THRESHOLDS);
  const necromancerProgress = buildProgress(metrics.oldestResolvedIssueDays, NECROMANCER_THRESHOLDS);

  const teamPlayerTier = resolveTier(metrics.maxTeamSize, TEAM_PLAYER_THRESHOLDS);
  const teamPlayerProgress = buildProgress(metrics.maxTeamSize, TEAM_PLAYER_THRESHOLDS);

  const explorerTier = resolveTier(metrics.externalRepoCount, EXPLORER_THRESHOLDS);
  const explorerProgress = buildProgress(metrics.externalRepoCount, EXPLORER_THRESHOLDS);

  const stargazerTier = resolveTier(metrics.starredCount, STARGAZER_THRESHOLDS);
  const stargazerProgress = buildProgress(metrics.starredCount, STARGAZER_THRESHOLDS);

  return [
    {
      id: 'mergeMaster',
      category: 'collaboration',
      unlocked: mergeMasterTier !== null,
      tier: mergeMasterTier,
      statLabel: `${formatCompactNumber(metrics.totalMergedPRs)} merged PRs`,
      progress: mergeMasterProgress,
      score: computeTierScore(mergeMasterTier, mergeMasterProgress),
    },
    {
      id: 'hawkEye',
      category: 'collaboration',
      unlocked: hawkEyeTier !== null,
      tier: hawkEyeTier,
      statLabel: `${formatCompactNumber(metrics.totalReviews)} PR reviews`,
      progress: hawkEyeProgress,
      score: computeTierScore(hawkEyeTier, hawkEyeProgress),
    },
    {
      id: 'bugHunter',
      category: 'collaboration',
      unlocked: bugHunterTier !== null,
      tier: bugHunterTier,
      statLabel: `${formatCompactNumber(metrics.totalClosedIssues)} closed issues`,
      progress: bugHunterProgress,
      score: computeTierScore(bugHunterTier, bugHunterProgress),
    },
    {
      id: 'necromancer',
      category: 'collaboration',
      unlocked: necromancerTier !== null,
      tier: necromancerTier,
      statLabel: `${metrics.oldestResolvedIssueDays}d old issue`,
      progress: necromancerProgress,
      score: computeTierScore(necromancerTier, necromancerProgress),
    },
    {
      id: 'teamPlayer',
      category: 'collaboration',
      unlocked: teamPlayerTier !== null,
      tier: teamPlayerTier,
      statLabel: `${metrics.maxTeamSize} team members`,
      progress: teamPlayerProgress,
      score: computeTierScore(teamPlayerTier, teamPlayerProgress),
    },
    {
      id: 'explorer',
      category: 'collaboration',
      unlocked: explorerTier !== null,
      tier: explorerTier,
      statLabel: `${metrics.externalRepoCount} external repos`,
      progress: explorerProgress,
      score: computeTierScore(explorerTier, explorerProgress),
    },
    {
      id: 'stargazer',
      category: 'collaboration',
      unlocked: stargazerTier !== null,
      tier: stargazerTier,
      statLabel: `${formatCompactNumber(metrics.starredCount)} starred`,
      progress: stargazerProgress,
      score: computeTierScore(stargazerTier, stargazerProgress),
    },
  ];
}

export function calculateCollaborationBadges(profile: DeveloperProfile): CollaborationBadgeResult {
  const metrics = measureCollaborationMetrics(profile);
  return {
    mergeMaster: resolveTier(metrics.totalMergedPRs, MERGE_MASTER_THRESHOLDS) !== null,
    hawkEye: resolveTier(metrics.totalReviews, HAWK_EYE_THRESHOLDS) !== null,
    bugHunter: resolveTier(metrics.totalClosedIssues, BUG_HUNTER_THRESHOLDS) !== null,
    necromancer: resolveTier(metrics.oldestResolvedIssueDays, NECROMANCER_THRESHOLDS) !== null,
    teamPlayer: resolveTier(metrics.maxTeamSize, TEAM_PLAYER_THRESHOLDS) !== null,
    explorer: resolveTier(metrics.externalRepoCount, EXPLORER_THRESHOLDS) !== null,
    stargazer: resolveTier(metrics.starredCount, STARGAZER_THRESHOLDS) !== null,
  };
}
