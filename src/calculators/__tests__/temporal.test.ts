import { describe, it, expect } from 'vitest';
import { evaluateTemporalBadges, resolveTimezone } from '../temporal.js';
import { emptyProfile, nightOwlProfile, weekendWarriorProfile, marathonerProfile, sprinterProfile } from '../../__tests__/mocks/profiles.js';
import type { BadgeEvaluation } from '../types.js';

function isUnlocked(badges: BadgeEvaluation[], id: string): boolean {
  return badges.find((b) => b.id === id)?.unlocked ?? false;
}

describe('Temporal Badges', () => {
  it('should award Night Owl for 30%+ late night commits', () => {
    const result = evaluateTemporalBadges(nightOwlProfile);
    expect(isUnlocked(result, 'nightOwl')).toBe(true);
    expect(isUnlocked(result, 'earlyBird')).toBe(false);
    expect(isUnlocked(result, 'weekendWarrior')).toBe(false);
  });

  it('should award Early Bird for early morning consistency', () => {
    const result = evaluateTemporalBadges({
      ...emptyProfile,
      commitTimes: [
        '2024-01-01T06:00:00Z',
        '2024-01-01T06:30:00Z',
        '2024-01-01T07:00:00Z',
        '2024-01-01T12:00:00Z',
        '2024-01-01T13:00:00Z',
        '2024-01-01T14:00:00Z',
        '2024-01-01T15:00:00Z',
        '2024-01-01T16:00:00Z',
        '2024-01-01T17:00:00Z',
        '2024-01-01T18:00:00Z',
      ],
      location: null,
    });
    expect(isUnlocked(result, 'earlyBird')).toBe(true);
  });

  it('should award Weekend Warrior for weekend focus', () => {
    expect(isUnlocked(evaluateTemporalBadges(weekendWarriorProfile), 'weekendWarrior')).toBe(true);
  });

  it('should award Marathoner for 30 day streak', () => {
    expect(isUnlocked(evaluateTemporalBadges(marathonerProfile), 'marathoner')).toBe(true);
  });

  it('should award Sprinter for 50+ contributions in one day', () => {
    expect(isUnlocked(evaluateTemporalBadges(sprinterProfile), 'sprinter')).toBe(true);
  });

  it('should award Sprinter for exactly 50 contributions in one day', () => {
    const result = evaluateTemporalBadges({
      ...emptyProfile,
      dailyContributions: [{ date: '2024-01-01', count: 50, weekday: 1 }],
    });
    expect(isUnlocked(result, 'sprinter')).toBe(true);
  });

  it('should not overlap Night Owl and Early Bird at 04:00-04:59', () => {
    const result = evaluateTemporalBadges({
      ...emptyProfile,
      commitTimes: [
        '2024-01-01T04:15:00Z',
        '2024-01-01T04:30:00Z',
        '2024-01-01T04:45:00Z',
        '2024-01-01T12:00:00Z',
        '2024-01-01T13:00:00Z',
      ],
    });
    expect(isUnlocked(result, 'nightOwl')).toBe(true);
    expect(isUnlocked(result, 'earlyBird')).toBe(false);
  });

  it('should evaluate Weekend Warrior in the resolved user timezone', () => {
    const location = 'Los Angeles, USA';
    const result = evaluateTemporalBadges({
      ...emptyProfile,
      location,
      commitTimes: [
        '2024-01-06T01:00:00Z',
        '2024-01-06T02:00:00Z',
        '2024-01-06T03:00:00Z',
      ],
    });
    expect(resolveTimezone(location)).toBe('America/Los_Angeles');
    expect(isUnlocked(result, 'weekendWarrior')).toBe(false);
  });

  it('should ignore invalid commit timestamps and empty location segments safely', () => {
    const location = ' , / | ';
    const result = evaluateTemporalBadges({
      ...emptyProfile,
      location,
      commitTimes: ['not-a-date', '2024-01-01T02:00:00Z'],
    });
    expect(resolveTimezone(location)).toBe('UTC');
    expect(isUnlocked(result, 'nightOwl')).toBe(true);
  });

  it('resolves direct IANA zones, accented cities, abbreviations, and rejects prototype keys', () => {
    expect(resolveTimezone('Europe/Berlin')).toBe('Europe/Berlin');
    expect(resolveTimezone('São Paulo, Brasil')).toBe('America/Sao_Paulo');
    expect(resolveTimezone('Zürich, Switzerland')).toBe('Europe/Zurich');
    expect(resolveTimezone('PST')).toBe('America/Los_Angeles');
    expect(resolveTimezone('constructor')).toBe('UTC');
    expect(resolveTimezone('toString')).toBe('UTC');
  });
});
