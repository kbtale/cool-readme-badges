import type { DeveloperProfile } from '../fetcher/types.js';
import type { BadgeEvaluation } from './types.js';
import { buildProgress, computeTierScore, formatCompactNumber, resolveTier } from './tiers.js';

export interface MilestoneBadgeResult {
  starMagnet: boolean;
  trendSetter: boolean;
  socialButterfly: boolean;
  soloArtist: boolean;
  archivist: boolean;
  githubVeteran: boolean;
  prolificBuilder: boolean;
  forkMagnet: boolean;
}

const STAR_MAGNET_THRESHOLDS = [100, 500, 1500, 5000, 15000] as const;
const TREND_SETTER_THRESHOLDS = [128, 250, 500, 1200, 2500] as const;
const SOCIAL_BUTTERFLY_THRESHOLDS = [50, 125, 300, 750, 1500] as const;
const SOLO_ARTIST_THRESHOLDS = [500, 1200, 3000, 6000, 12000] as const;
const ARCHIVIST_THRESHOLDS = [5, 10, 20, 35, 60] as const;
const GITHUB_VETERAN_THRESHOLDS = [5, 7, 10, 13, 16] as const;
const PROLIFIC_BUILDER_THRESHOLDS = [25, 50, 90, 150, 250] as const;
const FORK_MAGNET_THRESHOLDS = [25, 75, 250, 750, 2000] as const;

interface MilestoneMetrics {
  totalStars: number;
  totalForks: number;
  repositoryCount: number;
  accountAgeYears: number;
  maxVelocity: number;
  followers: number;
  following: number;
  socialMin: number;
  soloCommits: number;
  archivedCount: number;
}

function measureMilestoneMetrics(profile: DeveloperProfile): MilestoneMetrics {
  const { totalStars, totalForks, repositoryCount, followers, following, repositories } = profile;

  let maxVelocity = 0;
  let soloCommits = 0;
  let archivedCount = 0;

  const nowMs = Date.now();
  const msInMonth = 1000 * 60 * 60 * 24 * 30;
  const msInYear = 1000 * 60 * 60 * 24 * 365.25;

  let accountAgeYears = 0;
  if (profile.accountCreatedAt) {
    const joinedMs = new Date(profile.accountCreatedAt).getTime();
    if (!Number.isNaN(joinedMs) && nowMs > joinedMs) {
      accountAgeYears = Math.floor((nowMs - joinedMs) / msInYear);
    }
  }

  for (const repo of repositories) {
    if (repo.stars >= 128) {
      const createdMs = new Date(repo.createdAt).getTime();
      if (!Number.isNaN(createdMs)) {
        let ageInMonths = (nowMs - createdMs) / msInMonth;
        if (ageInMonths < 1) {
          ageInMonths = 1;
        }
        const velocity = repo.stars / ageInMonths;
        if (velocity > maxVelocity) {
          maxVelocity = velocity;
        }
      }
    }

    if (repo.collaboratorCount <= 1) {
      soloCommits += repo.totalCommits;
    }

    if (repo.isArchived) {
      archivedCount++;
    }
  }

  return {
    totalStars,
    totalForks,
    repositoryCount,
    accountAgeYears,
    maxVelocity: Math.round(maxVelocity),
    followers,
    following,
    socialMin: Math.min(followers, following),
    soloCommits,
    archivedCount,
  };
}

export function evaluateMilestoneBadges(profile: DeveloperProfile): BadgeEvaluation[] {
  const metrics = measureMilestoneMetrics(profile);

  const starMagnetTier = resolveTier(metrics.totalStars, STAR_MAGNET_THRESHOLDS, true);
  const starMagnetProgress = buildProgress(metrics.totalStars, STAR_MAGNET_THRESHOLDS, true);

  const trendSetterTier = resolveTier(metrics.maxVelocity, TREND_SETTER_THRESHOLDS);
  const trendSetterProgress = buildProgress(metrics.maxVelocity, TREND_SETTER_THRESHOLDS);

  const socialTier = resolveTier(metrics.socialMin, SOCIAL_BUTTERFLY_THRESHOLDS);
  const socialProgress = buildProgress(metrics.socialMin, SOCIAL_BUTTERFLY_THRESHOLDS);

  const soloTier = resolveTier(metrics.soloCommits, SOLO_ARTIST_THRESHOLDS);
  const soloProgress = buildProgress(metrics.soloCommits, SOLO_ARTIST_THRESHOLDS);

  const archivistTier = resolveTier(metrics.archivedCount, ARCHIVIST_THRESHOLDS);
  const archivistProgress = buildProgress(metrics.archivedCount, ARCHIVIST_THRESHOLDS);

  const veteranTier = resolveTier(metrics.accountAgeYears, GITHUB_VETERAN_THRESHOLDS);
  const veteranProgress = buildProgress(metrics.accountAgeYears, GITHUB_VETERAN_THRESHOLDS);

  const builderTier = resolveTier(metrics.repositoryCount, PROLIFIC_BUILDER_THRESHOLDS);
  const builderProgress = buildProgress(metrics.repositoryCount, PROLIFIC_BUILDER_THRESHOLDS);

  const forkTier = resolveTier(metrics.totalForks, FORK_MAGNET_THRESHOLDS);
  const forkProgress = buildProgress(metrics.totalForks, FORK_MAGNET_THRESHOLDS);

  return [
    {
      id: 'starMagnet',
      category: 'milestones',
      unlocked: starMagnetTier !== null,
      tier: starMagnetTier,
      statLabel: `${formatCompactNumber(metrics.totalStars)} total stars`,
      progress: starMagnetProgress,
      score: computeTierScore(starMagnetTier, starMagnetProgress),
    },
    {
      id: 'trendSetter',
      category: 'milestones',
      unlocked: trendSetterTier !== null,
      tier: trendSetterTier,
      statLabel: `${formatCompactNumber(metrics.maxVelocity)} stars/mo`,
      progress: trendSetterProgress,
      score: computeTierScore(trendSetterTier, trendSetterProgress),
    },
    {
      id: 'socialButterfly',
      category: 'milestones',
      unlocked: socialTier !== null,
      tier: socialTier,
      statLabel: `${formatCompactNumber(metrics.followers)} / ${formatCompactNumber(metrics.following)}`,
      progress: socialProgress,
      score: computeTierScore(socialTier, socialProgress),
    },
    {
      id: 'soloArtist',
      category: 'milestones',
      unlocked: soloTier !== null,
      tier: soloTier,
      statLabel: `${formatCompactNumber(metrics.soloCommits)} solo commits`,
      progress: soloProgress,
      score: computeTierScore(soloTier, soloProgress),
    },
    {
      id: 'archivist',
      category: 'milestones',
      unlocked: archivistTier !== null,
      tier: archivistTier,
      statLabel: `${metrics.archivedCount} archived repos`,
      progress: archivistProgress,
      score: computeTierScore(archivistTier, archivistProgress),
    },
    {
      id: 'githubVeteran',
      category: 'milestones',
      unlocked: veteranTier !== null,
      tier: veteranTier,
      statLabel: `${metrics.accountAgeYears}y on GitHub`,
      progress: veteranProgress,
      score: computeTierScore(veteranTier, veteranProgress),
    },
    {
      id: 'prolificBuilder',
      category: 'milestones',
      unlocked: builderTier !== null,
      tier: builderTier,
      statLabel: `${formatCompactNumber(metrics.repositoryCount)} public repos`,
      progress: builderProgress,
      score: computeTierScore(builderTier, builderProgress),
    },
    {
      id: 'forkMagnet',
      category: 'milestones',
      unlocked: forkTier !== null,
      tier: forkTier,
      statLabel: `${formatCompactNumber(metrics.totalForks)} total forks`,
      progress: forkProgress,
      score: computeTierScore(forkTier, forkProgress),
    },
  ];
}

export function calculateMilestoneBadges(profile: DeveloperProfile): MilestoneBadgeResult {
  const metrics = measureMilestoneMetrics(profile);
  return {
    starMagnet: resolveTier(metrics.totalStars, STAR_MAGNET_THRESHOLDS, true) !== null,
    trendSetter: resolveTier(metrics.maxVelocity, TREND_SETTER_THRESHOLDS) !== null,
    socialButterfly: resolveTier(metrics.socialMin, SOCIAL_BUTTERFLY_THRESHOLDS) !== null,
    soloArtist: resolveTier(metrics.soloCommits, SOLO_ARTIST_THRESHOLDS) !== null,
    archivist: resolveTier(metrics.archivedCount, ARCHIVIST_THRESHOLDS) !== null,
    githubVeteran: resolveTier(metrics.accountAgeYears, GITHUB_VETERAN_THRESHOLDS) !== null,
    prolificBuilder: resolveTier(metrics.repositoryCount, PROLIFIC_BUILDER_THRESHOLDS) !== null,
    forkMagnet: resolveTier(metrics.totalForks, FORK_MAGNET_THRESHOLDS) !== null,
  };
}
