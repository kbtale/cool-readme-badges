import { describe, it, expect } from 'vitest';
import { evaluateMilestoneBadges } from '../milestones.js';
import { emptyProfile, starMagnetProfile, trendSetterProfile } from '../../__tests__/mocks/profiles.js';
import type { BadgeEvaluation } from '../types.js';

function isUnlocked(badges: BadgeEvaluation[], id: string): boolean {
  return badges.find((b) => b.id === id)?.unlocked ?? false;
}

describe('Milestone Badges', () => {
  it('should award Star Magnet for > 100 stars', () => {
    expect(isUnlocked(evaluateMilestoneBadges(starMagnetProfile), 'starMagnet')).toBe(true);
  });

  it('should award Social Butterfly for 50+ followers and following', () => {
    const result = evaluateMilestoneBadges({ ...emptyProfile, followers: 50, following: 50 });
    expect(isUnlocked(result, 'socialButterfly')).toBe(true);
  });

  it('should award Trend Setter for high velocity repos', () => {
    expect(isUnlocked(evaluateMilestoneBadges(trendSetterProfile), 'trendSetter')).toBe(true);
  });

  it('should award Solo Artist for 500+ commits in solo repos', () => {
    const result = evaluateMilestoneBadges({
      ...emptyProfile,
      repositories: [
        {
          name: 'solo-repo',
          stars: 10,
          forks: 0,
          diskUsage: 100,
          primaryLanguage: 'TypeScript',
          createdAt: '2020-01-01T00:00:00Z',
          isArchived: false,
          totalCommits: 600,
          collaboratorCount: 1,
          languages: [],
        },
      ],
    });
    expect(isUnlocked(result, 'soloArtist')).toBe(true);
  });

  it('should award Archivist for 5+ archived repos', () => {
    const result = evaluateMilestoneBadges({
      ...emptyProfile,
      repositories: Array.from({ length: 5 }, (_, i) => ({
        name: `archived-repo-${i}`,
        stars: 0,
        forks: 0,
        diskUsage: 100,
        primaryLanguage: 'TypeScript',
        createdAt: '2020-01-01T00:00:00Z',
        isArchived: true,
        totalCommits: 10,
        collaboratorCount: 1,
        languages: [],
      })),
    });
    expect(isUnlocked(result, 'archivist')).toBe(true);
  });
});
