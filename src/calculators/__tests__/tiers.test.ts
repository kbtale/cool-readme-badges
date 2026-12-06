import { describe, it, expect } from 'vitest';
import {
  evaluateAllBadges,
  calculateAllBadges,
  filterAndSortBadges,
  resolveTier,
  buildProgress,
} from '../index.js';
import {
  emptyProfile,
  nightOwlProfile,
  polyglotProfile,
  starMagnetProfile,
} from '../../__tests__/mocks/profiles.js';

describe('Tiered Badge Evaluation & Curation', () => {
  it('resolves Base, Bronze, Silver, Gold, and Obsidian tiers accurately', () => {
    const thresholds = [50, 125, 300, 750, 1500] as const;
    expect(resolveTier(49, thresholds)).toBeNull();
    expect(resolveTier(50, thresholds)).toBe('base');
    expect(resolveTier(125, thresholds)).toBe('bronze');
    expect(resolveTier(300, thresholds)).toBe('silver');
    expect(resolveTier(750, thresholds)).toBe('gold');
    expect(resolveTier(1500, thresholds)).toBe('obsidian');
  });

  it('builds progress toward the next tier threshold', () => {
    const thresholds = [50, 125, 300, 750, 1500] as const;
    expect(buildProgress(25, thresholds)).toEqual({ current: 25, target: 50 });
    expect(buildProgress(80, thresholds)).toEqual({ current: 80, target: 125 });
    expect(buildProgress(1800, thresholds)).toEqual({ current: 1800, target: 1500 });
  });

  it('evaluates all 30 badges with stat labels and preserves calculateAllBadges', () => {
    const richProfile = {
      ...nightOwlProfile,
      languages: polyglotProfile.languages,
      totalStars: 5500,
      totalMergedPRs: 1600,
      totalReviews: 320,
      totalClosedIssues: 60,
    };

    const evaluations = evaluateAllBadges(richProfile);
    expect(evaluations).toHaveLength(30);

    const mergeMaster = evaluations.find((b) => b.id === 'mergeMaster');
    expect(mergeMaster?.unlocked).toBe(true);
    expect(mergeMaster?.tier).toBe('obsidian');
    expect(mergeMaster?.statLabel).toBe('1.6k merged PRs');

    const starMagnet = evaluations.find((b) => b.id === 'starMagnet');
    expect(starMagnet?.tier).toBe('gold');
    expect(starMagnet?.statLabel).toBe('5.5k total stars');

    const hawkEye = evaluations.find((b) => b.id === 'hawkEye');
    expect(hawkEye?.tier).toBe('silver');

    const nightOwl = evaluations.find((b) => b.id === 'nightOwl');
    expect(nightOwl?.tier).toBe('bronze');
    expect(nightOwl?.statLabel).toBe('40% after midnight');

    const bugHunter = evaluations.find((b) => b.id === 'bugHunter');
    expect(bugHunter?.tier).toBe('base');
    expect(bugHunter?.statLabel).toBe('60 closed issues');

    const unlockedIds = calculateAllBadges(richProfile);
    expect(unlockedIds).toContain('mergeMaster');
    expect(unlockedIds).toContain('starMagnet');
    expect(unlockedIds).toContain('nightOwl');
    expect(unlockedIds).toContain('polyglot');
  });

  it('filters and sorts badges by include, exclude, max, sortBy, and showLocked', () => {
    const evaluations = evaluateAllBadges({
      ...starMagnetProfile,
      totalStars: 12000,
      totalMergedPRs: 60,
      totalReviews: 200,
    });

    const unlockedOnly = filterAndSortBadges(evaluations);
    expect(unlockedOnly.map((b) => b.id)).toEqual(['mergeMaster', 'hawkEye', 'starMagnet']);

    const sortedByTier = filterAndSortBadges(evaluations, { sortBy: 'tier' });
    expect(sortedByTier[0]?.id).toBe('starMagnet');
    expect(sortedByTier[1]?.id).toBe('hawkEye');
    expect(sortedByTier[2]?.id).toBe('mergeMaster');

    const includedAndCapped = filterAndSortBadges(evaluations, {
      includeBadges: ['starMagnet', 'mergeMaster', 'nightOwl'],
      showLocked: true,
      maxBadges: 2,
    });
    expect(includedAndCapped).toHaveLength(2);
    expect(includedAndCapped.every((b) => b.unlocked)).toBe(true);

    const excluded = filterAndSortBadges(evaluations, {
      excludeBadges: ['mergeMaster'],
    });
    expect(excluded.map((b) => b.id)).toEqual(['hawkEye', 'starMagnet']);

    const emptyUnlocked = filterAndSortBadges(evaluateAllBadges(emptyProfile), {
      showLocked: true,
      maxBadges: 4,
    });
    expect(emptyUnlocked).toHaveLength(4);
    expect(emptyUnlocked.every((b) => !b.unlocked)).toBe(true);
  });
});
