import type { DeveloperProfile } from '../fetcher/types.js';
import type { BadgeEvaluation } from './types.js';
import { evaluateMetric, formatCompactNumber } from './tiers.js';

const MS_PER_MONTH = 1000 * 60 * 60 * 24 * 30;
const MS_PER_YEAR = 1000 * 60 * 60 * 24 * 365.25;

function measureMilestoneRepoStats(repositories: DeveloperProfile['repositories'], nowMs: number) {
  let maxVelocity = 0;
  let soloCommits = 0;
  let archivedCount = 0;

  for (const repo of repositories) {
    if (repo.stars >= 128) {
      const createdMs = Date.parse(repo.createdAt);
      if (!Number.isNaN(createdMs)) {
        const months = Math.max(1, (nowMs - createdMs) / MS_PER_MONTH);
        maxVelocity = Math.max(maxVelocity, repo.stars / months);
      }
    }
    if (repo.collaboratorCount <= 1) soloCommits += repo.totalCommits;
    if (repo.isArchived) archivedCount++;
  }

  return { maxVelocity: Math.round(maxVelocity), soloCommits, archivedCount };
}

function measureAccountAgeYears(accountCreatedAt: string | null | undefined, nowMs: number): number {
  if (!accountCreatedAt) return 0;
  const joinedMs = Date.parse(accountCreatedAt);
  return !Number.isNaN(joinedMs) && nowMs > joinedMs
    ? Math.floor((nowMs - joinedMs) / MS_PER_YEAR)
    : 0;
}

export function evaluateMilestoneBadges(profile: DeveloperProfile): BadgeEvaluation[] {
  const nowMs = Date.now();
  const { maxVelocity, soloCommits, archivedCount } = measureMilestoneRepoStats(
    profile.repositories,
    nowMs
  );
  const accountAgeYears = measureAccountAgeYears(profile.accountCreatedAt, nowMs);

  return [
    evaluateMetric({
      id: 'starMagnet',
      category: 'milestones',
      value: profile.totalStars,
      thresholds: [100, 500, 1500, 5000, 15000],
      strictBase: true,
      statLabel: `${formatCompactNumber(profile.totalStars)} total stars`,
    }),
    evaluateMetric({
      id: 'trendSetter',
      category: 'milestones',
      value: maxVelocity,
      thresholds: [128, 250, 500, 1200, 2500],
      statLabel: `${formatCompactNumber(maxVelocity)} stars/mo`,
    }),
    evaluateMetric({
      id: 'socialButterfly',
      category: 'milestones',
      value: Math.min(profile.followers, profile.following),
      thresholds: [50, 125, 300, 750, 1500],
      statLabel: `${formatCompactNumber(profile.followers)} / ${formatCompactNumber(profile.following)}`,
    }),
    evaluateMetric({
      id: 'soloArtist',
      category: 'milestones',
      value: soloCommits,
      thresholds: [500, 1200, 3000, 6000, 12000],
      statLabel: `${formatCompactNumber(soloCommits)} solo commits`,
    }),
    evaluateMetric({
      id: 'archivist',
      category: 'milestones',
      value: archivedCount,
      thresholds: [5, 10, 20, 35, 60],
      statLabel: `${archivedCount} archived repos`,
    }),
    evaluateMetric({
      id: 'githubVeteran',
      category: 'milestones',
      value: accountAgeYears,
      thresholds: [5, 7, 10, 13, 16],
      statLabel: `${accountAgeYears}y on GitHub`,
    }),
    evaluateMetric({
      id: 'prolificBuilder',
      category: 'milestones',
      value: profile.repositoryCount,
      thresholds: [25, 50, 90, 150, 250],
      statLabel: `${formatCompactNumber(profile.repositoryCount)} public repos`,
    }),
    evaluateMetric({
      id: 'forkMagnet',
      category: 'milestones',
      value: profile.totalForks,
      thresholds: [25, 75, 250, 750, 2000],
      statLabel: `${formatCompactNumber(profile.totalForks)} total forks`,
    }),
  ];
}
