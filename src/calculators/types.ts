export type BadgeCategory = 'temporal' | 'language' | 'collaboration' | 'milestones' | 'craft';

export type BadgeDataSource = 'rest' | 'rest-partial' | 'graphql-only';

export type BadgeTier = 'base' | 'bronze' | 'silver' | 'gold' | 'obsidian';

export type BadgeSortBy = 'default' | 'tier' | 'category';

export interface BadgeProgress {
  current: number;
  target: number;
}

export interface BadgeEvaluation {
  id: string;
  category: BadgeCategory;
  unlocked: boolean;
  tier: BadgeTier | null;
  statLabel: string;
  progress: BadgeProgress;
  score: number;
}

export interface BadgeCurationOptions {
  includeBadges?: string[];
  excludeBadges?: string[];
  maxBadges?: number;
  sortBy?: BadgeSortBy;
  showLocked?: boolean;
}
