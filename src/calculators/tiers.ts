import type {
  BadgeCategory,
  BadgeCurationOptions,
  BadgeEvaluation,
  BadgeProgress,
  BadgeSortBy,
  BadgeTier,
} from './types.js';

export type TierThresholds = readonly [number, number, number, number, number];

const ORDERED_TIERS: readonly BadgeTier[] = ['base', 'bronze', 'silver', 'gold', 'obsidian'];

export const TIER_ORDER: Readonly<Record<BadgeTier, number>> = {
  base: 1,
  bronze: 2,
  silver: 3,
  gold: 4,
  obsidian: 5,
};

export const CATEGORY_ORDER: Readonly<Record<BadgeCategory, number>> = {
  temporal: 1,
  language: 2,
  collaboration: 3,
  milestones: 4,
  craft: 5,
};

export function resolveTier(
  value: number,
  thresholds: TierThresholds,
  strictBase = false
): BadgeTier | null {
  for (let i = ORDERED_TIERS.length - 1; i >= 0; i--) {
    const threshold = thresholds[i];
    const tier = ORDERED_TIERS[i];
    if (threshold === undefined || tier === undefined) continue;
    const qualified = i === 0 && strictBase ? value > threshold : value >= threshold;
    if (qualified) return tier;
  }
  return null;
}

export function buildProgress(
  value: number,
  thresholds: TierThresholds,
  strictBase = false
): BadgeProgress {
  const current = Math.max(0, Math.round(value));
  const tier = resolveTier(value, thresholds, strictBase);
  if (!tier) {
    return { current, target: strictBase ? thresholds[0] + 1 : thresholds[0] };
  }
  const nextIndex = Math.min(ORDERED_TIERS.length - 1, TIER_ORDER[tier]);
  return { current, target: thresholds[nextIndex] ?? thresholds[4] };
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

export interface MetricBadgeInput {
  readonly id: string;
  readonly category: BadgeCategory;
  readonly value: number;
  readonly thresholds: TierThresholds;
  readonly statLabel: string | ((tier: BadgeTier | null) => string);
  readonly strictBase?: boolean;
}

export function evaluateMetric(input: MetricBadgeInput): BadgeEvaluation {
  const strict = input.strictBase === true;
  const tier = resolveTier(input.value, input.thresholds, strict);
  const progress = buildProgress(input.value, input.thresholds, strict);
  const score = computeTierScore(tier, progress);
  const statLabel = typeof input.statLabel === 'function' ? input.statLabel(tier) : input.statLabel;

  if (tier === null) {
    return { id: input.id, category: input.category, unlocked: false, tier: null, statLabel, progress, score };
  }
  return { id: input.id, category: input.category, unlocked: true, tier, statLabel, progress, score };
}

function toIdSet(ids?: string[]): Set<string> | null {
  if (!ids || ids.length === 0) return null;
  const trimmed = ids.map((id) => id.trim()).filter(Boolean);
  return trimmed.length > 0 ? new Set(trimmed) : null;
}

function compareUnlocked(a: BadgeEvaluation, b: BadgeEvaluation): number {
  return Number(b.unlocked) - Number(a.unlocked);
}

const SORT_COMPARATORS: Readonly<Record<BadgeSortBy, (a: BadgeEvaluation, b: BadgeEvaluation) => number>> = {
  tier: (a, b) => compareUnlocked(a, b) || b.score - a.score || a.id.localeCompare(b.id),
  category: (a, b) =>
    CATEGORY_ORDER[a.category] - CATEGORY_ORDER[b.category] ||
    compareUnlocked(a, b) ||
    b.score - a.score,
  default: (a, b) => compareUnlocked(a, b),
};

export function filterAndSortBadges(
  evaluations: BadgeEvaluation[],
  options: BadgeCurationOptions = {}
): BadgeEvaluation[] {
  const includeSet = toIdSet(options.includeBadges);
  const excludeSet = toIdSet(options.excludeBadges);
  const showLocked = options.showLocked === true;
  const sortBy = options.sortBy ?? 'default';

  let result = evaluations.filter(
    (badge) =>
      (showLocked || badge.unlocked) &&
      (!includeSet || includeSet.has(badge.id)) &&
      (!excludeSet || !excludeSet.has(badge.id))
  );

  if (sortBy !== 'default' || showLocked) {
    result = [...result].sort(SORT_COMPARATORS[sortBy]);
  }

  return options.maxBadges !== undefined && options.maxBadges > 0
    ? result.slice(0, Math.floor(options.maxBadges))
    : result;
}
