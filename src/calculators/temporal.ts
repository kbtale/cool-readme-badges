import { findFromCityStateProvince } from 'city-timezones';
import { formatInTimeZone } from 'date-fns-tz';
import type { DeveloperProfile } from '../fetcher/types.js';
import type { BadgeEvaluation } from './types.js';
import { evaluateMetric } from './tiers.js';

function isValidTimezone(tz: string): boolean {
  try {
    formatInTimeZone(new Date(0), tz, 'HH');
    return true;
  } catch {
    return false;
  }
}

export function resolveTimezone(location: string | null): string {
  if (!location || location.trim().toUpperCase() === 'UTC') return 'UTC';

  const parts = location
    .split(/[,/|]/)
    .map((part) => part.trim())
    .filter(Boolean);

  for (const part of parts) {
    const matches = findFromCityStateProvince(part);
    if (matches.length === 0) continue;
    const top = [...matches].sort((a, b) => b.pop - a.pop)[0];
    if (top?.timezone && isValidTimezone(top.timezone)) {
      return top.timezone;
    }
  }
  return 'UTC';
}

function measureCommitWindows(commitTimes: string[], timezone: string) {
  let valid = 0;
  let night = 0;
  let early = 0;
  let weekend = 0;

  for (const raw of commitTimes) {
    const date = new Date(raw);
    if (Number.isNaN(date.getTime())) continue;
    valid++;
    const hour = Number.parseInt(formatInTimeZone(date, timezone, 'HH'), 10);
    const isoDay = formatInTimeZone(date, timezone, 'i');
    if (hour >= 0 && hour < 5) night++;
    if (hour >= 5 && hour < 8) early++;
    if (isoDay === '6' || isoDay === '7') weekend++;
  }

  const pct = (count: number) => (valid > 0 ? (count / valid) * 100 : 0);
  return { nightPct: pct(night), earlyPct: pct(early), weekendPct: pct(weekend) };
}

function measureDailyContributions(days: DeveloperProfile['dailyContributions']) {
  let streak = 0;
  let maxStreak = 0;
  let maxDaily = 0;

  for (const day of days) {
    streak = day.count > 0 ? streak + 1 : 0;
    if (streak > maxStreak) maxStreak = streak;
    if (day.count > maxDaily) maxDaily = day.count;
  }
  return { maxStreak, maxDaily };
}

export function evaluateTemporalBadges(profile: DeveloperProfile): BadgeEvaluation[] {
  const timezone = resolveTimezone(profile.location);
  const { nightPct, earlyPct, weekendPct } = measureCommitWindows(profile.commitTimes, timezone);
  const { maxStreak, maxDaily } = measureDailyContributions(profile.dailyContributions);

  return [
    evaluateMetric({
      id: 'nightOwl',
      category: 'temporal',
      value: nightPct,
      thresholds: [20, 30, 45, 60, 75],
      statLabel: `${Math.round(nightPct)}% after midnight`,
    }),
    evaluateMetric({
      id: 'earlyBird',
      category: 'temporal',
      value: earlyPct,
      thresholds: [20, 30, 45, 60, 75],
      statLabel: `${Math.round(earlyPct)}% early morning`,
    }),
    evaluateMetric({
      id: 'weekendWarrior',
      category: 'temporal',
      value: weekendPct,
      thresholds: [50, 60, 72, 82, 90],
      strictBase: true,
      statLabel: `${Math.round(weekendPct)}% on weekends`,
    }),
    evaluateMetric({
      id: 'marathoner',
      category: 'temporal',
      value: maxStreak,
      thresholds: [30, 60, 100, 200, 365],
      statLabel: `${maxStreak}d streak`,
    }),
    evaluateMetric({
      id: 'sprinter',
      category: 'temporal',
      value: maxDaily,
      thresholds: [50, 100, 175, 300, 500],
      statLabel: `${maxDaily}/day peak`,
    }),
  ];
}
