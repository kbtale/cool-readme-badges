import type { DeveloperProfile } from '../fetcher/types.js';
import type { BadgeEvaluation } from './types.js';
import { buildProgress, computeTierScore, formatCompactNumber, resolveTier } from './tiers.js';

export interface MilestoneBadgeResult {
  starMagnet: boolean;
  trendSetter: boolean;
  socialButterfly: boolean;
  soloArtist: boolean;
  archivist: boolean;
}

const STAR_MAGNET_THRESHOLDS = [100, 500, 2000, 10000] as const;
const TREND_SETTER_THRESHOLDS = [128, 300, 750, 2000] as const;
const SOCIAL_BUTTERFLY_THRESHOLDS = [50, 150, 500, 1000] as const;
const SOLO_ARTIST_THRESHOLDS = [500, 1500, 4000, 10000] as const;
const ARCHIVIST_THRESHOLDS = [5, 10, 20, 40] as const;

interface MilestoneMetrics {
  totalStars: number;
  maxVelocity: number;
  followers: number;
  following: number;
  socialMin: number;
  soloCommits: number;
  archivedCount: number;
}

function measureMilestoneMetrics(profile: DeveloperProfile): MilestoneMetrics {
  const { totalStars, followers, following, repositories } = profile;

  let maxVelocity = 0;
  let soloCommits = 0;
  let archivedCount = 0;

  const nowMs = Date.now();
  const msInMonth = 1000 * 60 * 60 * 24 * 30;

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
  };
}
