import type { DeveloperProfile } from '../fetcher/types.js';
import type { BadgeEvaluation } from './types.js';
import { evaluateMetric, formatCompactNumber } from './tiers.js';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

function measureOldestResolvedIssueDays(issues: DeveloperProfile['latestIssues']): number {
  let oldest = 0;
  for (const issue of issues) {
    if (!issue.closedAt) continue;
    const created = Date.parse(issue.createdAt);
    const closed = Date.parse(issue.closedAt);
    if (Number.isNaN(created) || Number.isNaN(closed)) continue;
    oldest = Math.max(oldest, (closed - created) / MS_PER_DAY);
  }
  return Math.floor(oldest);
}

function measureContributedRepos(profile: DeveloperProfile) {
  let maxTeamSize = 0;
  const externalRepos = new Set<string>();
  const ownerSelf = profile.username.toLowerCase();

  for (const repo of profile.contributedRepos) {
    maxTeamSize = Math.max(maxTeamSize, repo.collaboratorCount);
    if (repo.isFork || repo.owner.toLowerCase() !== ownerSelf) {
      const rawKey = repo.nameWithOwner && repo.nameWithOwner.length > 0 ? repo.nameWithOwner : repo.owner;
      const key = rawKey.toLowerCase();
      if (key) externalRepos.add(key);
    }
  }
  return { maxTeamSize, externalCount: externalRepos.size };
}

export function evaluateCollaborationBadges(profile: DeveloperProfile): BadgeEvaluation[] {
  const oldestDays = measureOldestResolvedIssueDays(profile.latestIssues);
  const { maxTeamSize, externalCount } = measureContributedRepos(profile);
  const starredCount = profile.starredCount ?? 0;

  return [
    evaluateMetric({
      id: 'mergeMaster',
      category: 'collaboration',
      value: profile.totalMergedPRs,
      thresholds: [50, 125, 300, 750, 1500],
      statLabel: `${formatCompactNumber(profile.totalMergedPRs)} merged PRs`,
    }),
    evaluateMetric({
      id: 'hawkEye',
      category: 'collaboration',
      value: profile.totalReviews,
      thresholds: [50, 125, 300, 750, 1500],
      statLabel: `${formatCompactNumber(profile.totalReviews)} PR reviews`,
    }),
    evaluateMetric({
      id: 'bugHunter',
      category: 'collaboration',
      value: profile.totalClosedIssues,
      thresholds: [50, 125, 300, 750, 1500],
      statLabel: `${formatCompactNumber(profile.totalClosedIssues)} closed issues`,
    }),
    evaluateMetric({
      id: 'necromancer',
      category: 'collaboration',
      value: oldestDays,
      thresholds: [365, 540, 730, 1095, 1825],
      statLabel: `${oldestDays}d old issue`,
    }),
    evaluateMetric({
      id: 'teamPlayer',
      category: 'collaboration',
      value: maxTeamSize,
      thresholds: [10, 20, 40, 75, 150],
      statLabel: `${maxTeamSize} team members`,
    }),
    evaluateMetric({
      id: 'explorer',
      category: 'collaboration',
      value: externalCount,
      thresholds: [10, 20, 35, 60, 100],
      statLabel: `${externalCount} external repos`,
    }),
    evaluateMetric({
      id: 'stargazer',
      category: 'collaboration',
      value: starredCount,
      thresholds: [100, 250, 600, 1500, 3000],
      statLabel: `${formatCompactNumber(starredCount)} starred`,
    }),
  ];
}
