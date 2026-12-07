import type { DeveloperProfile } from '../fetcher/types.js';
import type { BadgeEvaluation } from './types.js';
import { evaluateMetric } from './tiers.js';

const SIXTY_DAYS_MS = 60 * 24 * 60 * 60 * 1000;
const YEAR_MS = 365.25 * 24 * 60 * 60 * 1000;
const MIN_QUALITY_STARS = 5;
const MIN_TAGGED_REPOS = 5;

function hasLiveHomepage(homepage: string | null | undefined, isArchived: boolean): boolean {
  if (isArchived || !homepage) return false;
  const trimmed = homepage.trim();
  return /^https?:\/\//i.test(trimmed) || trimmed.includes('.');
}

function measureMaintenanceSpanYears(
  repo: DeveloperProfile['repositories'][number]
): number {
  if (!repo.pushedAt || repo.stars < MIN_QUALITY_STARS) return 0;
  const pushedMs = Date.parse(repo.pushedAt);
  const createdMs = Date.parse(repo.createdAt);
  if (Number.isNaN(pushedMs) || Number.isNaN(createdMs) || pushedMs <= createdMs) return 0;
  return (pushedMs - createdMs) / YEAR_MS;
}

function isLicensedQualityRepo(repo: DeveloperProfile['repositories'][number]): boolean {
  return Boolean(repo.licenseSpdxId && repo.licenseSpdxId !== 'NOASSERTION' && repo.stars >= MIN_QUALITY_STARS);
}

function isRecentlyActive(repo: DeveloperProfile['repositories'][number], nowMs: number): boolean {
  if (repo.isArchived || !repo.pushedAt) return false;
  const pushedMs = Date.parse(repo.pushedAt);
  return !Number.isNaN(pushedMs) && nowMs - pushedMs <= SIXTY_DAYS_MS;
}

function measureCraftMetrics(profile: DeveloperProfile) {
  const nowMs = Date.now();
  let liveSiteCount = 0;
  let licensedCount = 0;
  let longestYears = 0;
  let activeRecentCount = 0;
  let taggedRepoCount = 0;
  const uniqueTopics = new Set<string>();

  for (const repo of profile.repositories) {
    if (hasLiveHomepage(repo.homepage, repo.isArchived)) liveSiteCount++;
    if (isLicensedQualityRepo(repo)) licensedCount++;
    if (isRecentlyActive(repo, nowMs)) activeRecentCount++;
    longestYears = Math.max(longestYears, measureMaintenanceSpanYears(repo));

    const cleanTopics = (repo.topics ?? []).map((t) => t.trim().toLowerCase()).filter(Boolean);
    if (cleanTopics.length > 0) {
      taggedRepoCount++;
      for (const topic of cleanTopics) uniqueTopics.add(topic);
    }
  }

  return {
    liveSiteCount,
    licensedCount,
    longestYears,
    activeRecentCount,
    uniqueTopicCount: uniqueTopics.size,
    qualifiedTopics: taggedRepoCount >= MIN_TAGGED_REPOS ? uniqueTopics.size : 0,
  };
}

export function evaluateCraftBadges(profile: DeveloperProfile): BadgeEvaluation[] {
  const m = measureCraftMetrics(profile);
  const formattedYears =
    m.longestYears >= 10 ? `${Math.round(m.longestYears)}y` : `${Number(m.longestYears.toFixed(1))}y`;

  return [
    evaluateMetric({
      id: 'liveShipper',
      category: 'craft',
      value: m.liveSiteCount,
      thresholds: [5, 10, 20, 35, 60],
      statLabel: `${m.liveSiteCount} live sites`,
    }),
    evaluateMetric({
      id: 'openSourceCitizen',
      category: 'craft',
      value: m.licensedCount,
      thresholds: [5, 10, 20, 35, 60],
      statLabel: `${m.licensedCount} licensed repos`,
    }),
    evaluateMetric({
      id: 'longTermMaintainer',
      category: 'craft',
      value: m.longestYears,
      thresholds: [2, 4, 6, 8, 12],
      statLabel: `${formattedYears} maintained`,
    }),
    evaluateMetric({
      id: 'activeFleet',
      category: 'craft',
      value: m.activeRecentCount,
      thresholds: [6, 10, 18, 28, 45],
      statLabel: `${m.activeRecentCount} active repos`,
    }),
    evaluateMetric({
      id: 'topicTagger',
      category: 'craft',
      value: m.qualifiedTopics,
      thresholds: [15, 30, 55, 85, 120],
      statLabel: `${m.uniqueTopicCount} topics`,
    }),
  ];
}
