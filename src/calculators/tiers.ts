import type {
  BadgeCategory,
  BadgeCurationOptions,
  BadgeEvaluation,
  BadgeProgress,
  BadgeTier,
} from './types.js';

export type TierThresholds = readonly [number, number, number, number, number];

export const TIER_ORDER: Record<BadgeTier, number> = {
  base: 1,
  bronze: 2,
  silver: 3,
  gold: 4,
  obsidian: 5,
};

export const CATEGORY_ORDER: Record<BadgeCategory, number> = {
  temporal: 1,
  language: 2,
  collaboration: 3,
  milestones: 4,
  craft: 5,
};

export function resolveTier(
  value: number,
  thresholds: TierThresholds,
  strictBase: boolean = false
): BadgeTier | null {
  const [base, bronze, silver, gold, obsidian] = thresholds;
  if (value >= obsidian) return 'obsidian';
  if (value >= gold) return 'gold';
  if (value >= silver) return 'silver';
  if (value >= bronze) return 'bronze';
  if (strictBase ? value > base : value >= base) return 'base';
  return null;
}

export function buildProgress(
  value: number,
  thresholds: TierThresholds,
  strictBase: boolean = false
): BadgeProgress {
  const [base, bronze, silver, gold, obsidian] = thresholds;
  const clampedCurrent = Math.max(0, Math.round(value));
  const tier = resolveTier(value, thresholds, strictBase);

  if (!tier) {
    return { current: clampedCurrent, target: strictBase ? base + 1 : base };
  }
  if (tier === 'base') {
    return { current: clampedCurrent, target: bronze };
  }
  if (tier === 'bronze') {
    return { current: clampedCurrent, target: silver };
  }
  if (tier === 'silver') {
    return { current: clampedCurrent, target: gold };
  }
  if (tier === 'gold') {
    return { current: clampedCurrent, target: obsidian };
  }
  return { current: clampedCurrent, target: obsidian };
}

export function computeTierScore(tier: BadgeTier | null, progress: BadgeProgress): number {
  const tierBase = tier ? TIER_ORDER[tier] * 1000 : 0;
  const ratio = progress.target > 0 ? Math.min(1, progress.current / progress.target) : 0;
  return tierBase + Math.round(ratio * 999);
}

export function formatCompactNumber(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return String(Math.round(value));
}

export function filterAndSortBadges(
  evaluations: BadgeEvaluation[],
  options: BadgeCurationOptions = {}
): BadgeEvaluation[] {
  const includeSet =
    options.includeBadges && options.includeBadges.length > 0
      ? new Set(options.includeBadges.map((id) => id.trim()).filter(Boolean))
      : null;

  const excludeSet =
    options.excludeBadges && options.excludeBadges.length > 0
      ? new Set(options.excludeBadges.map((id) => id.trim()).filter(Boolean))
      : null;

  const showLocked = options.showLocked === true;

  let filtered = evaluations.filter((badge) => {
    if (!showLocked && !badge.unlocked) {
      return false;
    }
    if (includeSet && !includeSet.has(badge.id)) {
      return false;
    }
    if (excludeSet && excludeSet.has(badge.id)) {
      return false;
    }
    return true;
  });

  const sortBy = options.sortBy ?? 'default';

  if (sortBy === 'tier') {
    filtered = [...filtered].sort((a, b) => {
      if (a.unlocked !== b.unlocked) {
        return a.unlocked ? -1 : 1;
      }
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      return a.id.localeCompare(b.id);
    });
  } else if (sortBy === 'category') {
    filtered = [...filtered].sort((a, b) => {
      const catDiff = CATEGORY_ORDER[a.category] - CATEGORY_ORDER[b.category];
      if (catDiff !== 0) {
        return catDiff;
      }
      if (a.unlocked !== b.unlocked) {
        return a.unlocked ? -1 : 1;
      }
      return b.score - a.score;
    });
  } else if (showLocked) {
    filtered = [...filtered].sort((a, b) => {
      if (a.unlocked !== b.unlocked) {
        return a.unlocked ? -1 : 1;
      }
      return 0;
    });
  }

  if (options.maxBadges !== undefined && options.maxBadges > 0) {
    filtered = filtered.slice(0, Math.floor(options.maxBadges));
  }

  return filtered;
}
