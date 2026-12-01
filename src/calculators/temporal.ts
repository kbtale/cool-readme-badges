import { findFromCityStateProvince } from 'city-timezones';
import { formatInTimeZone } from 'date-fns-tz';
import type { DeveloperProfile } from '../fetcher/types.js';

export interface TemporalBadgeResult {
  nightOwl: boolean;
  earlyBird: boolean;
  weekendWarrior: boolean;
  marathoner: boolean;
  sprinter: boolean;
  timezone: string;
}

function isValidTimezone(tz: string): boolean {
  try {
    formatInTimeZone(new Date(0), tz, 'HH');
    return true;
  } catch {
    return false;
  }
}

function resolveTimezone(location: string | null): string {
  if (!location) return 'UTC';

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

export function calculateTemporalBadges(profile: DeveloperProfile): TemporalBadgeResult {
  const { commitTimes, location } = profile;
  const timezone = resolveTimezone(location);

  if (commitTimes.length === 0 && profile.dailyContributions.length === 0) {
    return {
      nightOwl: false,
      earlyBird: false,
      weekendWarrior: false,
      marathoner: false,
      sprinter: false,
      timezone,
    };
  }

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

  const threshold = 0.2;
  const isWeekendWarrior = validCommitCount > 0 && weekendCount / validCommitCount > 0.5;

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
    nightOwl: validCommitCount > 0 && nightOwlCount / validCommitCount >= threshold,
    earlyBird: validCommitCount > 0 && earlyBirdCount / validCommitCount >= threshold,
    weekendWarrior: isWeekendWarrior,
    marathoner: maxStreak >= 30,
    sprinter: maxDailyCount >= 50,
    timezone,
  };
}
