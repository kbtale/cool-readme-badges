import { findFromCityStateProvince } from 'city-timezones';
import { formatInTimeZone } from 'date-fns-tz';
import type { DeveloperProfile } from '../fetcher/types.js';
import type { BadgeEvaluation } from './types.js';
import { buildProgress, computeTierScore, resolveTier } from './tiers.js';

export interface TemporalBadgeResult {
  nightOwl: boolean;
  earlyBird: boolean;
  weekendWarrior: boolean;
  marathoner: boolean;
  sprinter: boolean;
  timezone: string;
}

const NIGHT_OWL_THRESHOLDS = [20, 30, 45, 60, 75] as const;
const EARLY_BIRD_THRESHOLDS = [20, 30, 45, 60, 75] as const;
const WEEKEND_WARRIOR_THRESHOLDS = [50, 60, 72, 82, 90] as const;
const MARATHONER_THRESHOLDS = [30, 60, 100, 200, 365] as const;
const SPRINTER_THRESHOLDS = [50, 100, 175, 300, 500] as const;

function isValidTimezone(tz: string): boolean {
  try {
    formatInTimeZone(new Date(0), tz, 'HH');
    return true;
  } catch {
    return false;
  }
}

function resolveTimezone(location: string | null): string {
  if (!location || location.trim().toUpperCase() === 'UTC') return 'UTC';

  const parts = location
    .split(/[,/|]/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);

  for (const part of parts) {
    const matches = findFromCityStateProvince(part);
    if (matches && matches.length > 0) {
      const sorted = [...matches].sort((a, b) => (b.pop ?? 0) - (a.pop ?? 0));
      const candidate = sorted[0]?.timezone;
      if (candidate && isValidTimezone(candidate)) {
        return candidate;
      }
    }
  }

  return 'UTC';
}

interface TemporalMetrics {
  timezone: string;
  nightOwlPct: number;
  earlyBirdPct: number;
  weekendPct: number;
  maxStreak: number;
  maxDailyCount: number;
}

function measureTemporalMetrics(profile: DeveloperProfile): TemporalMetrics {
  const { commitTimes, location } = profile;
  const timezone = resolveTimezone(location);

  let validCommitCount = 0;
  let nightOwlCount = 0;
  let earlyBirdCount = 0;
  let weekendCount = 0;

  for (const timeStr of commitTimes) {
    const date = new Date(timeStr);
    if (Number.isNaN(date.getTime())) {
      continue;
    }

    validCommitCount++;
    const hour = parseInt(formatInTimeZone(date, timezone, 'HH'), 10);
    const isoDay = formatInTimeZone(date, timezone, 'i');

    if (hour >= 0 && hour < 5) {
      nightOwlCount++;
    }
    if (hour >= 5 && hour < 8) {
      earlyBirdCount++;
    }
    if (isoDay === '6' || isoDay === '7') {
      weekendCount++;
    }
  }

  let currentStreak = 0;
  let maxStreak = 0;
  let maxDailyCount = 0;

  for (const day of profile.dailyContributions) {
    if (day.count > 0) {
      currentStreak++;
      if (currentStreak > maxStreak) {
        maxStreak = currentStreak;
      }
    } else {
      currentStreak = 0;
    }

    if (day.count > maxDailyCount) {
      maxDailyCount = day.count;
    }
  }

  return {
    timezone,
    nightOwlPct: validCommitCount > 0 ? (nightOwlCount / validCommitCount) * 100 : 0,
    earlyBirdPct: validCommitCount > 0 ? (earlyBirdCount / validCommitCount) * 100 : 0,
    weekendPct: validCommitCount > 0 ? (weekendCount / validCommitCount) * 100 : 0,
    maxStreak,
    maxDailyCount,
  };
}

export function evaluateTemporalBadges(profile: DeveloperProfile): BadgeEvaluation[] {
  const metrics = measureTemporalMetrics(profile);

  const nightOwlTier = resolveTier(metrics.nightOwlPct, NIGHT_OWL_THRESHOLDS);
  const nightOwlProgress = buildProgress(metrics.nightOwlPct, NIGHT_OWL_THRESHOLDS);

  const earlyBirdTier = resolveTier(metrics.earlyBirdPct, EARLY_BIRD_THRESHOLDS);
  const earlyBirdProgress = buildProgress(metrics.earlyBirdPct, EARLY_BIRD_THRESHOLDS);

  const weekendTier = resolveTier(metrics.weekendPct, WEEKEND_WARRIOR_THRESHOLDS, true);
  const weekendProgress = buildProgress(metrics.weekendPct, WEEKEND_WARRIOR_THRESHOLDS, true);

  const marathonerTier = resolveTier(metrics.maxStreak, MARATHONER_THRESHOLDS);
  const marathonerProgress = buildProgress(metrics.maxStreak, MARATHONER_THRESHOLDS);

  const sprinterTier = resolveTier(metrics.maxDailyCount, SPRINTER_THRESHOLDS);
  const sprinterProgress = buildProgress(metrics.maxDailyCount, SPRINTER_THRESHOLDS);

  return [
    {
      id: 'nightOwl',
      category: 'temporal',
      unlocked: nightOwlTier !== null,
      tier: nightOwlTier,
      statLabel: `${Math.round(metrics.nightOwlPct)}% after midnight`,
      progress: nightOwlProgress,
      score: computeTierScore(nightOwlTier, nightOwlProgress),
    },
    {
      id: 'earlyBird',
      category: 'temporal',
      unlocked: earlyBirdTier !== null,
      tier: earlyBirdTier,
      statLabel: `${Math.round(metrics.earlyBirdPct)}% early morning`,
      progress: earlyBirdProgress,
      score: computeTierScore(earlyBirdTier, earlyBirdProgress),
    },
    {
      id: 'weekendWarrior',
      category: 'temporal',
      unlocked: weekendTier !== null,
      tier: weekendTier,
      statLabel: `${Math.round(metrics.weekendPct)}% on weekends`,
      progress: weekendProgress,
      score: computeTierScore(weekendTier, weekendProgress),
    },
    {
      id: 'marathoner',
      category: 'temporal',
      unlocked: marathonerTier !== null,
      tier: marathonerTier,
      statLabel: `${metrics.maxStreak}d streak`,
      progress: marathonerProgress,
      score: computeTierScore(marathonerTier, marathonerProgress),
    },
    {
      id: 'sprinter',
      category: 'temporal',
      unlocked: sprinterTier !== null,
      tier: sprinterTier,
      statLabel: `${metrics.maxDailyCount}/day peak`,
      progress: sprinterProgress,
      score: computeTierScore(sprinterTier, sprinterProgress),
    },
  ];
}

export function calculateTemporalBadges(profile: DeveloperProfile): TemporalBadgeResult {
  const metrics = measureTemporalMetrics(profile);
  return {
    nightOwl: resolveTier(metrics.nightOwlPct, NIGHT_OWL_THRESHOLDS) !== null,
    earlyBird: resolveTier(metrics.earlyBirdPct, EARLY_BIRD_THRESHOLDS) !== null,
    weekendWarrior: resolveTier(metrics.weekendPct, WEEKEND_WARRIOR_THRESHOLDS, true) !== null,
    marathoner: resolveTier(metrics.maxStreak, MARATHONER_THRESHOLDS) !== null,
    sprinter: resolveTier(metrics.maxDailyCount, SPRINTER_THRESHOLDS) !== null,
    timezone: metrics.timezone,
  };
}
