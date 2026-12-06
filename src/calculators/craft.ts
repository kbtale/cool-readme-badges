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

const LIVE_SHIPPER_THRESHOLDS = [5, 10, 20, 35, 60] as const;
const OPEN_SOURCE_CITIZEN_THRESHOLDS = [5, 10, 20, 35, 60] as const;
const LONG_TERM_MAINTAINER_THRESHOLDS = [2, 4, 6, 8, 12] as const;
const ACTIVE_FLEET_THRESHOLDS = [6, 10, 18, 28, 45] as const;
const TOPIC_TAGGER_THRESHOLDS = [15, 30, 55, 85, 120] as const;

const MIN_STARS_FOR_QUALITY_REPO = 5;
const MIN_TAGGED_REPOS_FOR_TOPICS = 5;

interface CraftMetrics {
  liveSiteCount: number;
  starredLicensedRepoCount: number;
  longestMaintainedYears: number;
  activeRecentCount: number;
  uniqueTopicCount: number;
  taggedRepoCount: number;
}

function measureCraftMetrics(profile: DeveloperProfile): CraftMetrics {
  const nowMs = Date.now();
  const sixtyDaysMs = 60 * 24 * 60 * 60 * 1000;
  const yearMs = 365.25 * 24 * 60 * 60 * 1000;

  let liveSiteCount = 0;
  let starredLicensedRepoCount = 0;
  let longestMaintainedYears = 0;
  let activeRecentCount = 0;
  let taggedRepoCount = 0;
  const uniqueTopics = new Set<string>();

  for (const repo of profile.repositories) {
    if (!repo.isArchived && repo.homepage) {
      const trimmed = repo.homepage.trim();
      if (/^https?:\/\//i.test(trimmed) || trimmed.includes('.')) {
        liveSiteCount++;
      }
    }

    if (
      repo.licenseSpdxId &&
      repo.licenseSpdxId !== 'NOASSERTION' &&
      repo.stars >= MIN_STARS_FOR_QUALITY_REPO
    ) {
      starredLicensedRepoCount++;
    }

    if (repo.pushedAt) {
      const pushedMs = new Date(repo.pushedAt).getTime();
      const createdMs = new Date(repo.createdAt).getTime();

      if (!Number.isNaN(pushedMs)) {
        if (!repo.isArchived && nowMs - pushedMs <= sixtyDaysMs) {
          activeRecentCount++;
        }
        if (
          repo.stars >= MIN_STARS_FOR_QUALITY_REPO &&
          !Number.isNaN(createdMs) &&
          pushedMs > createdMs
        ) {
          const spanYears = (pushedMs - createdMs) / yearMs;
          if (spanYears > longestMaintainedYears) {
            longestMaintainedYears = spanYears;
          }
        }
      }
    }

    if (Array.isArray(repo.topics)) {
      let repoHasTopic = false;
      for (const topic of repo.topics) {
        const clean = topic.trim().toLowerCase();
        if (clean) {
          uniqueTopics.add(clean);
          repoHasTopic = true;
        }
      }
      if (repoHasTopic) {
        taggedRepoCount++;
      }
    }
  }

  return {
    liveSiteCount,
    starredLicensedRepoCount,
    longestMaintainedYears,
    activeRecentCount,
    uniqueTopicCount: uniqueTopics.size,
    taggedRepoCount,
  };
}

export function evaluateCraftBadges(profile: DeveloperProfile): BadgeEvaluation[] {
  const metrics = measureCraftMetrics(profile);

  const liveTier = resolveTier(metrics.liveSiteCount, LIVE_SHIPPER_THRESHOLDS);
  const liveProgress = buildProgress(metrics.liveSiteCount, LIVE_SHIPPER_THRESHOLDS);

  const licenseTier = resolveTier(metrics.starredLicensedRepoCount, OPEN_SOURCE_CITIZEN_THRESHOLDS);
  const licenseProgress = buildProgress(
    metrics.starredLicensedRepoCount,
    OPEN_SOURCE_CITIZEN_THRESHOLDS
  );

  const maintainerTier = resolveTier(metrics.longestMaintainedYears, LONG_TERM_MAINTAINER_THRESHOLDS);
  const maintainerProgress = buildProgress(
    metrics.longestMaintainedYears,
    LONG_TERM_MAINTAINER_THRESHOLDS
  );

  const fleetTier = resolveTier(metrics.activeRecentCount, ACTIVE_FLEET_THRESHOLDS);
  const fleetProgress = buildProgress(metrics.activeRecentCount, ACTIVE_FLEET_THRESHOLDS);

  const qualifiedTopics =
    metrics.taggedRepoCount >= MIN_TAGGED_REPOS_FOR_TOPICS ? metrics.uniqueTopicCount : 0;
  const topicTier = resolveTier(qualifiedTopics, TOPIC_TAGGER_THRESHOLDS);
  const topicProgress = buildProgress(qualifiedTopics, TOPIC_TAGGER_THRESHOLDS);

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
      statLabel: `${metrics.starredLicensedRepoCount} licensed repos`,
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
  const qualifiedTopics =
    metrics.taggedRepoCount >= MIN_TAGGED_REPOS_FOR_TOPICS ? metrics.uniqueTopicCount : 0;
  return {
    liveShipper: resolveTier(metrics.liveSiteCount, LIVE_SHIPPER_THRESHOLDS) !== null,
    openSourceCitizen:
      resolveTier(metrics.starredLicensedRepoCount, OPEN_SOURCE_CITIZEN_THRESHOLDS) !== null,
    longTermMaintainer:
      resolveTier(metrics.longestMaintainedYears, LONG_TERM_MAINTAINER_THRESHOLDS) !== null,
    activeFleet: resolveTier(metrics.activeRecentCount, ACTIVE_FLEET_THRESHOLDS) !== null,
    topicTagger: resolveTier(qualifiedTopics, TOPIC_TAGGER_THRESHOLDS) !== null,
  };
}
