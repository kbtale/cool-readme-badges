import type { BadgeCategory, BadgeSortBy, BadgeTier } from '@engine/calculators/index.js';
import type { DeveloperProfile } from '@engine/fetcher/types.js';
import {
  hasOwnKey,
  isValidHexColor,
  renderMaterialSwatchSvg,
  themeRegistry,
  type ReadmePlacement,
  type SavedBadgeConfig,
  type ThemeConfig,
} from '@engine/renderer/index.js';
import type { ColorMode, OutputMode } from '@engine/config.js';
import { buildGithubCreateProfileRepoUrl } from '../utils/snippets.ts';

export const THEME_GALLERY = [
  { id: 'clay', name: 'Clay', sampleBadge: 'marathoner' },
  { id: 'sticker', name: 'Sticker', sampleBadge: 'starMagnet' },
  { id: 'characters', name: 'Characters', sampleBadge: 'nightOwl' },
  { id: 'retro-pixel', name: 'Retro Pixel', sampleBadge: 'sprinter' },
  { id: 'blueprint', name: 'Blueprint', sampleBadge: 'explorer' },
  { id: 'basic', name: 'Basic', sampleBadge: 'polyglot' },
  { id: 'minimal', name: 'Minimal', sampleBadge: 'codeDiet' },
  { id: 'high-contrast', name: 'High Contrast', sampleBadge: 'mergeMaster' },
] as const;

export const SORT_OPTIONS: ReadonlyArray<{ value: BadgeSortBy; label: string }> = [
  { value: 'tier', label: 'Top activity first' },
  { value: 'default', label: 'Default order' },
  { value: 'category', label: 'Group by category' },
];

export const PLACEMENT_OPTIONS: ReadonlyArray<{ value: ReadmePlacement; label: string }> = [
  { value: 'top', label: 'Top' },
  { value: 'after-heading', label: 'After heading' },
  { value: 'bottom', label: 'Bottom' },
];

export type BadgeGuideFilter = 'all' | 'rest' | 'graphql-only' | BadgeCategory;

export const BADGE_CATEGORY_LABELS: Record<BadgeCategory, string> = {
  temporal: 'Temporal',
  language: 'Language',
  collaboration: 'Collaboration',
  milestones: 'Milestones',
  craft: 'Craft',
};

export const BADGE_GUIDE_FILTERS: ReadonlyArray<{ value: BadgeGuideFilter; label: string }> = [
  { value: 'all', label: 'All (30)' },
  { value: 'rest', label: 'Instant preview (18)' },
  { value: 'craft', label: 'Craft' },
  { value: 'milestones', label: 'Milestones' },
  { value: 'collaboration', label: 'Collaboration' },
  { value: 'language', label: 'Language' },
  { value: 'temporal', label: 'Temporal' },
  { value: 'graphql-only', label: 'App required (3)' },
];

export const QUICK_SAMPLE_USERS = ['sindresorhus', 'gaearon', 'torvalds'] as const;

export interface TierStyleSpec {
  key: BadgeTier;
  label: string;
  finish: string;
  stepSurface: string;
  stepValue: string;
  stepLabel: string;
  activeRing: string;
}

export const TIER_STYLES: readonly TierStyleSpec[] = [
  {
    key: 'base',
    label: 'Base',
    finish: 'Clean signature tile · First unlock',
    stepSurface: 'border-[#e2dfd6] bg-white hover:border-[#c9c5b8]',
    stepValue: 'text-[#1c1b18]',
    stepLabel: 'text-[#78766d]',
    activeRing: 'ring-1 ring-[#64748b] shadow-xs',
  },
  {
    key: 'bronze',
    label: 'Bronze',
    finish: 'Hand-forged architectural bronze',
    stepSurface: 'border-[#d9a87a]/55 bg-gradient-to-b from-[#fefaf5] to-[#f6e4ce] hover:border-[#b56c32]/70',
    stepValue: 'text-[#3a1c08]',
    stepLabel: 'text-[#8c4f1e]',
    activeRing: 'ring-1 ring-[#ad6329] shadow-xs',
  },
  {
    key: 'silver',
    label: 'Silver',
    finish: 'Anisotropic brushed titanium',
    stepSurface: 'border-[#a8bacf]/60 bg-gradient-to-b from-[#fbfdff] to-[#e4ecf6] hover:border-[#687d99]/75',
    stepValue: 'text-[#0e1c2f]',
    stepLabel: 'text-[#4c607a]',
    activeRing: 'ring-1 ring-[#64748b] shadow-xs',
  },
  {
    key: 'gold',
    label: 'Gold',
    finish: '24K satin-milled sovereign bullion',
    stepSurface: 'border-[#dbb035]/60 bg-gradient-to-b from-[#fffef5] to-[#faeba8] hover:border-[#b07b08]/80',
    stepValue: 'text-[#362103]',
    stepLabel: 'text-[#8c6106]',
    activeRing: 'ring-1 ring-[#b07b08] shadow-xs',
  },
  {
    key: 'obsidian',
    label: 'Obsidian',
    finish: 'Conchoidal volcanic dark-purple glass',
    stepSurface: 'border-[#9f75e8]/55 bg-gradient-to-b from-[#f7f2fe] to-[#e4d2fa] hover:border-[#6d28d9]/75',
    stepValue: 'text-[#180533]',
    stepLabel: 'text-[#5b21b6]',
    activeRing: 'ring-1 ring-[#551eb0] shadow-xs',
  },
];

export type ProfileState =
  | { readonly kind: 'demo'; readonly profile: DeveloperProfile }
  | {
      readonly kind: 'rest';
      readonly profile: DeveloperProfile;
      readonly limitedNote: string | null;
      readonly hasProfileRepo: boolean | null;
      readonly profileRepoBranch: string;
    }
  | { readonly kind: 'graphql'; readonly profile: DeveloperProfile };

export type AppConnection =
  | { readonly status: 'unconfigured' }
  | { readonly status: 'disconnected'; readonly appSlug: string }
  | {
      readonly status: 'connected';
      readonly appSlug: string;
      readonly login: string;
      readonly installationId: number;
      readonly uninstallUrl: string;
      readonly hasProfileRepo: boolean;
      readonly badgesInstalled: boolean;
    };

export interface AppBanner {
  tone: 'success' | 'warning' | 'error';
  text: string;
  linkHref?: string;
  linkLabel?: string;
}

export interface StudioConfig {
  theme: string;
  colorMode: ColorMode;
  canvasBackdrop: 'dark' | 'light';
  placement: ReadmePlacement;
  columns: number;
  sortBy: BadgeSortBy;
  outputMode: OutputMode;
  showLocked: boolean;
  showStats: boolean;
  showTiers: boolean;
  injectReadme: boolean;
  excludedBadges: string[];
  customBg: string;
  customText: string;
  customAccent: string;
}

export const DEFAULT_STUDIO_CONFIG: StudioConfig = {
  theme: 'clay',
  colorMode: 'light',
  canvasBackdrop: 'light',
  placement: 'top',
  columns: 6,
  sortBy: 'tier',
  outputMode: 'grid',
  showLocked: false,
  showStats: true,
  showTiers: true,
  injectReadme: true,
  excludedBadges: [],
  customBg: '',
  customText: '',
  customAccent: '',
};

export interface RawGithubAppStatus {
  configured?: boolean;
  appSlug?: string | null;
  connected?: boolean;
  login?: string;
  installationId?: number;
  uninstallUrl?: string;
  hasProfileRepo?: boolean;
  badgesInstalled?: boolean;
  savedConfig?: SavedBadgeConfig | null;
}

export function parseAppConnection(raw: RawGithubAppStatus | null): AppConnection {
  if (!raw || !raw.configured || !raw.appSlug) return { status: 'unconfigured' };
  if (raw.connected && raw.login && typeof raw.installationId === 'number') {
    return {
      status: 'connected',
      appSlug: raw.appSlug,
      login: raw.login,
      installationId: raw.installationId,
      uninstallUrl: raw.uninstallUrl ?? `https://github.com/settings/installations/${raw.installationId}`,
      hasProfileRepo: Boolean(raw.hasProfileRepo),
      badgesInstalled: Boolean(raw.badgesInstalled),
    };
  }
  return { status: 'disconnected', appSlug: raw.appSlug };
}

function pickOneOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && allowed.includes(value as T) ? (value as T) : fallback;
}

function mergeCustomColors(prev: StudioConfig, custom?: ThemeConfig) {
  return {
    customBg: custom?.bgColor ?? prev.customBg,
    customText: custom?.textColor ?? prev.customText,
    customAccent: custom?.accentColor ?? prev.customAccent,
  };
}

export function mergeSavedConfig(prev: StudioConfig, saved: SavedBadgeConfig): StudioConfig {
  const colorMode = pickOneOf(saved.colorMode, ['dark', 'light', 'auto'] as const, prev.colorMode);
  return {
    ...prev,
    ...mergeCustomColors(prev, saved.customTheme),
    theme: saved.theme && hasOwnKey(themeRegistry, saved.theme) ? saved.theme : prev.theme,
    colorMode,
    canvasBackdrop: colorMode === 'auto' ? prev.canvasBackdrop : colorMode,
    placement: pickOneOf(saved.placement, ['top', 'after-heading', 'bottom'] as const, prev.placement),
    columns: typeof saved.columns === 'number' ? saved.columns : prev.columns,
    sortBy: pickOneOf(saved.sortBy, ['default', 'tier', 'category'] as const, prev.sortBy),
    showLocked: saved.showLocked ?? prev.showLocked,
    showStats: saved.showStats ?? prev.showStats,
    showTiers: saved.showTiers ?? prev.showTiers,
    outputMode: pickOneOf(saved.outputMode, ['grid', 'individual'] as const, prev.outputMode),
    excludedBadges: Array.isArray(saved.excludeBadges) ? saved.excludeBadges : prev.excludedBadges,
  };
}

export function buildCustomTheme(config: StudioConfig): ThemeConfig {
  const next: ThemeConfig = {};
  if (isValidHexColor(config.customBg)) next.bgColor = config.customBg.trim();
  if (isValidHexColor(config.customText)) next.textColor = config.customText.trim();
  if (isValidHexColor(config.customAccent)) next.accentColor = config.customAccent.trim();
  return next;
}

export function buildInstallHref(config: StudioConfig, customTheme: ThemeConfig): string {
  const params = new URLSearchParams({
    theme: config.theme,
    colorMode: config.colorMode,
    placement: config.placement,
    columns: String(config.columns),
    sortBy: config.sortBy,
    outputMode: config.outputMode,
    showLocked: String(config.showLocked),
    showStats: String(config.showStats),
    showTiers: String(config.showTiers),
  });
  if (config.excludedBadges.length > 0) params.set('exclude', config.excludedBadges.join(','));
  if (customTheme.bgColor) params.set('bgColor', customTheme.bgColor);
  if (customTheme.textColor) params.set('textColor', customTheme.textColor);
  if (customTheme.accentColor) params.set('accentColor', customTheme.accentColor);
  return `/api/github/install?${params.toString()}`;
}

export function buildMaterialSwatchMap(mode: 'light' | 'dark'): Record<BadgeTier, string> {
  return {
    base: renderMaterialSwatchSvg('base', mode),
    bronze: renderMaterialSwatchSvg('bronze', mode),
    silver: renderMaterialSwatchSvg('silver', mode),
    gold: renderMaterialSwatchSvg('gold', mode),
    obsidian: renderMaterialSwatchSvg('obsidian', mode),
  };
}

const CALLBACK_ERROR_MESSAGES: Record<string, string> = {
  access_denied: 'GitHub authorization was cancelled. Click Add to GitHub anytime to try again.',
  installation_not_found:
    'GitHub App installation was not found for your account. Select your profile repository and try again.',
  sync_failed:
    'Connected to GitHub, but could not write to your profile repository yet. Click Update my README to retry.',
  missing_oauth_code:
    'GitHub did not return an authorization code. Try installing again or use the GitHub Action tab.',
  not_configured: 'GitHub App is not configured on this deployment. Use the GitHub Action tab instead.',
};

function buildStatusFeedback(status: string, user: string, badges: string | null) {
  if (status === 'installed') {
    return {
      hadCallbackParams: true,
      toastMessage: `Badges installed for @${user}`,
      banner: {
        tone: 'success' as const,
        text: `Installed ${badges ?? ''} badges in ${user}/${user}.`,
        linkHref: `https://github.com/${encodeURIComponent(user)}`,
        linkLabel: 'View profile on GitHub',
      },
    };
  }
  if (status === 'needs_profile_repo') {
    return {
      hadCallbackParams: true,
      toastMessage: null,
      banner: {
        tone: 'warning' as const,
        text: `Connected as @${user}, but ${user}/${user} does not exist yet.`,
        linkHref: buildGithubCreateProfileRepoUrl(user),
        linkLabel: `Create ${user}/${user}`,
      },
    };
  }
  return {
    hadCallbackParams: true,
    toastMessage: status === 'connected' ? `Connected as @${user}` : null,
    banner: null,
  };
}

export function parseCallbackFeedback(params: URLSearchParams): {
  banner: AppBanner | null;
  toastMessage: string | null;
  hadCallbackParams: boolean;
} {
  const statusParam = params.get('app_status');
  const errorParam = params.get('app_error');
  const userParam = params.get('user');

  if (statusParam && userParam) {
    return buildStatusFeedback(statusParam, userParam, params.get('badges'));
  }
  if (errorParam) {
    return {
      hadCallbackParams: true,
      toastMessage: null,
      banner: {
        tone: 'error',
        text:
          CALLBACK_ERROR_MESSAGES[errorParam] ??
          'Could not complete GitHub App connection. Try again or use the GitHub Action tab.',
      },
    };
  }
  return { hadCallbackParams: Boolean(statusParam || errorParam), toastMessage: null, banner: null };
}
