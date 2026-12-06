import type { BadgeProgress, BadgeTier } from '../../calculators/types.js';

export interface BadgeRenderContext {
  id: string;
  scopeId: string;
  title: string;
  description: string;
  tier: BadgeTier | null;
  unlocked: boolean;
  statLabel: string;
  progress: BadgeProgress;
  showTiers?: boolean;
  hasCustomBg?: boolean;
}

export interface ThemePalette {
  bg: string;
  surface: string;
  border: string;
  text: string;
  muted: string;
  accent: string;
  bronze: string;
  silver: string;
  gold: string;
  obsidian: string;
  lockedBg: string;
  lockedText: string;
  lockedBorder: string;
}

export interface BadgeTheme {
  name: string;
  palettes: {
    dark: ThemePalette;
    light: ThemePalette;
  };
  extraStyles?: string;
  renderCard: (ctx: BadgeRenderContext) => string;
  renderEmptyState?: () => string;
}
