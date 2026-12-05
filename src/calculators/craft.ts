import type { DeveloperProfile } from '../fetcher/types.js';
import type { BadgeEvaluation } from './types.js';
import { buildProgress, computeTierScore, resolveTier } from './tiers.js';

export interface CraftBadgeResult {
  liveShipper: boolean;
  openSourceCitizen: boolean;
  longTermMaintainer: boolean;
  activeFleet: boolean;
  topicTagger: boolean;
}

const LIVE_SHIPPER_THRESHOLDS = [2, 5, 12, 25] as const;
const OPEN_SOURCE_CITIZEN_THRESHOLDS = [5, 15, 30, 60] as const;
const LONG_TERM_MAINTAINER_THRESHOLDS = [1, 2, 4, 6] as const;
const ACTIVE_FLEET_THRESHOLDS = [3, 6, 12, 20] as const;
const TOPIC_TAGGER_THRESHOLDS = [5, 15, 30, 60] as const;

interface CraftMetrics {
  liveSiteCount: number;
  licensedRepoCount: number;
  longestMaintainedYears: number;
  activeRecentCount: number;
  uniqueTopicCount: number;
}

function measureCraftMetrics(profile: DeveloperProfile): CraftMetrics {
  const nowMs = Date.now();
  const ninetyDaysMs = 90 * 24 * 60 * 60 * 1000;
  const yearMs = 365.25 * 24 * 60 * 60 * 1000;

  let liveSiteCount = 0;
  let licensedRepoCount = 0;
  let longestMaintainedYears = 0;
  let activeRecentCount = 0;
  const uniqueTopics = new Set<string>();

  for (const repo of profile.repositories) {
    if (repo.homepage && /^https?:\/\//i.test(repo.homepage.trim())) {
      liveSiteCount++;
    } else if (repo.homepage && repo.homepage.trim().includes('.')) {
      liveSiteCount++;
    }

    if (repo.licenseSpdxId && repo.licenseSpdxId !== 'NOASSERTION') {
      licensedRepoCount++;
    }

    if (repo.pushedAt) {
      const pushedMs = new Date(repo.pushedAt).getTime();
      const createdMs = new Date(repo.createdAt).getTime();

      if (!Number.isNaN(pushedMs)) {
        if (nowMs - pushedMs <= ninetyDaysMs) {
          activeRecentCount++;
        }
        if (!Number.isNaN(createdMs) && pushedMs > createdMs) {
          const spanYears = (pushedMs - createdMs) / yearMs;
          if (spanYears > longestMaintainedYears) {
            longestMaintainedYears = spanYears;
          }
        }
      }
    }

    if (Array.isArray(repo.topics)) {
      for (const topic of repo.topics) {
        const clean = topic.trim().toLowerCase();
        if (clean) {
          uniqueTopics.add(clean);
        }
      }
    }
  }

  return {
    liveSiteCount,
    licensedRepoCount,
    longestMaintainedYears,
    activeRecentCount,
    uniqueTopicCount: uniqueTopics.size,
  };
}

export function evaluateCraftBadges(profile: DeveloperProfile): BadgeEvaluation[] {
  const metrics = measureCraftMetrics(profile);

  const liveTier = resolveTier(metrics.liveSiteCount, LIVE_SHIPPER_THRESHOLDS);
  const liveProgress = buildProgress(metrics.liveSiteCount, LIVE_SHIPPER_THRESHOLDS);

  const licenseTier = resolveTier(metrics.licensedRepoCount, OPEN_SOURCE_CITIZEN_THRESHOLDS);
  const licenseProgress = buildProgress(metrics.licensedRepoCount, OPEN_SOURCE_CITIZEN_THRESHOLDS);

  const maintainerTier = resolveTier(metrics.longestMaintainedYears, LONG_TERM_MAINTAINER_THRESHOLDS);
  const maintainerProgress = buildProgress(
    metrics.longestMaintainedYears,
    LONG_TERM_MAINTAINER_THRESHOLDS
  );

  const fleetTier = resolveTier(metrics.activeRecentCount, ACTIVE_FLEET_THRESHOLDS);
  const fleetProgress = buildProgress(metrics.activeRecentCount, ACTIVE_FLEET_THRESHOLDS);

  const topicTier = resolveTier(metrics.uniqueTopicCount, TOPIC_TAGGER_THRESHOLDS);
  const topicProgress = buildProgress(metrics.uniqueTopicCount, TOPIC_TAGGER_THRESHOLDS);

  const formattedYears =
    metrics.longestMaintainedYears >= 10
      ? `${Math.round(metrics.longestMaintainedYears)}y`
      : `${Number(metrics.longestMaintainedYears.toFixed(1))}y`;

  return [
    {
      id: 'liveShipper',
      category: 'craft',
      unlocked: liveTier !== null,
      tier: liveTier,
      statLabel: `${metrics.liveSiteCount} live sites`,
      progress: liveProgress,
      score: computeTierScore(liveTier, liveProgress),
    },
    {
      id: 'openSourceCitizen',
      category: 'craft',
      unlocked: licenseTier !== null,
      tier: licenseTier,
      statLabel: `${metrics.licensedRepoCount} licensed repos`,
      progress: licenseProgress,
      score: computeTierScore(licenseTier, licenseProgress),
    },
    {
      id: 'longTermMaintainer',
      category: 'craft',
      unlocked: maintainerTier !== null,
      tier: maintainerTier,
      statLabel: `${formattedYears} maintained`,
      progress: maintainerProgress,
      score: computeTierScore(maintainerTier, maintainerProgress),
    },
    {
      id: 'activeFleet',
      category: 'craft',
      unlocked: fleetTier !== null,
      tier: fleetTier,
      statLabel: `${metrics.activeRecentCount} active repos`,
      progress: fleetProgress,
      score: computeTierScore(fleetTier, fleetProgress),
    },
    {
      id: 'topicTagger',
      category: 'craft',
      unlocked: topicTier !== null,
      tier: topicTier,
      statLabel: `${metrics.uniqueTopicCount} topics`,
      progress: topicProgress,
      score: computeTierScore(topicTier, topicProgress),
    },
  ];
}

export function calculateCraftBadges(profile: DeveloperProfile): CraftBadgeResult {
  const metrics = measureCraftMetrics(profile);
  return {
    liveShipper: resolveTier(metrics.liveSiteCount, LIVE_SHIPPER_THRESHOLDS) !== null,
    openSourceCitizen: resolveTier(metrics.licensedRepoCount, OPEN_SOURCE_CITIZEN_THRESHOLDS) !== null,
    longTermMaintainer:
      resolveTier(metrics.longestMaintainedYears, LONG_TERM_MAINTAINER_THRESHOLDS) !== null,
    activeFleet: resolveTier(metrics.activeRecentCount, ACTIVE_FLEET_THRESHOLDS) !== null,
    topicTagger: resolveTier(metrics.uniqueTopicCount, TOPIC_TAGGER_THRESHOLDS) !== null,
  };
}
