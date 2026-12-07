export type BadgeCategory = 'temporal' | 'language' | 'collaboration' | 'milestones' | 'craft';

export type BadgeDataSource = 'rest' | 'rest-partial' | 'graphql-only';

export type BadgeTier = 'base' | 'bronze' | 'silver' | 'gold' | 'obsidian';

export type BadgeSortBy = 'default' | 'tier' | 'category';

export interface BadgeProgress {
  readonly current: number;
  readonly target: number;
}

interface BadgeEvaluationBase {
  readonly id: string;
  readonly category: BadgeCategory;
  readonly statLabel: string;
  readonly progress: BadgeProgress;
  readonly score: number;
}

export type UnlockedBadgeEvaluation = BadgeEvaluationBase & {
  readonly unlocked: true;
  readonly tier: BadgeTier;
};

export type LockedBadgeEvaluation = BadgeEvaluationBase & {
  readonly unlocked: false;
  readonly tier: null;
};

export type BadgeEvaluation = UnlockedBadgeEvaluation | LockedBadgeEvaluation;

export interface BadgeCurationOptions {
  includeBadges?: string[];
  excludeBadges?: string[];
  maxBadges?: number;
  sortBy?: BadgeSortBy;
  showLocked?: boolean;
}
