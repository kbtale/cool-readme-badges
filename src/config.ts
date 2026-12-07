import type { BadgeEvaluation, BadgeSortBy } from './calculators/types.js';
import {
  DEFAULT_GRID_CONFIG,
  generateIndividualSVGs,
  generateSVG,
  hasOwnKey,
  isValidHexColor,
  type ThemeConfig,
} from './renderer/index.js';
import { themeRegistry } from './renderer/themes/index.js';

export type ColorMode = 'dark' | 'light' | 'auto';
export type OutputMode = 'grid' | 'individual';

export const VALID_COLOR_MODES: ReadonlySet<ColorMode> = new Set(['dark', 'light', 'auto']);
export const VALID_SORT_BY: ReadonlySet<BadgeSortBy> = new Set(['default', 'tier', 'category']);
export const VALID_OUTPUT_MODES: ReadonlySet<OutputMode> = new Set(['grid', 'individual']);

export const THEME_COLOR_KEYS: ReadonlyArray<keyof ThemeConfig> = [
  'bgColor',
  'textColor',
  'accentColor',
  'borderColor',
  'mutedColor',
];

export interface BadgeRenderOptions {
  theme: string;
  colorMode: ColorMode;
  columns: number;
  showStats: boolean;
  showTiers: boolean;
  outputMode: OutputMode;
  customTheme?: ThemeConfig;
}

export type RenderedArtifacts =
  | { readonly mode: 'grid'; readonly svg: string; readonly badgeIds: string[] }
  | { readonly mode: 'individual'; readonly files: Record<string, string>; readonly badgeIds: string[] };

export function parseEnumValue<T extends string>(
  raw: string | null | undefined,
  valid: ReadonlySet<T>,
  fallback: T,
  onInvalid?: (value: string) => void
): T {
  if (!raw) return fallback;
  if (valid.has(raw as T)) return raw as T;
  onInvalid?.(raw);
  return fallback;
}

export function resolveThemeName(
  raw: string | null | undefined,
  fallback = 'clay',
  onInvalid?: (value: string) => void
): string {
  if (!raw) return fallback;
  if (hasOwnKey(themeRegistry, raw)) return raw;
  onInvalid?.(raw);
  return fallback;
}

export function parsePositiveInt(
  raw: string | number | null | undefined,
  bounds: { min?: number; max?: number } = {}
): number | null {
  const min = bounds.min ?? 1;
  const max = bounds.max ?? Number.MAX_SAFE_INTEGER;
  const parsed = typeof raw === 'number' ? Math.round(raw) : Number.parseInt(raw ?? '', 10);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) return null;
  return parsed;
}

export function splitBadgeIds(raw: string | null | undefined): string[] {
  if (!raw?.trim()) return [];
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function sanitizeThemeConfig(
  raw: Record<string, unknown> | null | undefined,
  onInvalidKey?: (key: keyof ThemeConfig) => void
): ThemeConfig {
  const validated: ThemeConfig = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return validated;

  for (const key of THEME_COLOR_KEYS) {
    const value = raw[key];
    if (value === undefined) continue;
    if (isValidHexColor(value)) {
      validated[key] = value.trim();
    } else {
      onInvalidKey?.(key);
    }
  }
  return validated;
}

export function renderBadgeArtifacts(
  badges: BadgeEvaluation[],
  options: BadgeRenderOptions
): RenderedArtifacts {
  const badgeIds = badges.map((b) => b.id);
  const customTheme =
    options.customTheme && Object.keys(options.customTheme).length > 0
      ? options.customTheme
      : undefined;

  if (options.outputMode === 'individual') {
    const svgs = generateIndividualSVGs(badges, options.theme, options.colorMode, customTheme, {
      ...DEFAULT_GRID_CONFIG,
      columns: 1,
      showStats: options.showStats,
      showTiers: options.showTiers,
    });
    const files =
      Object.keys(svgs).length > 0
        ? svgs
        : { 'empty.svg': generateSVG([], options.theme, options.colorMode, customTheme) };
    return { mode: 'individual', files, badgeIds };
  }

  const svg = generateSVG(badges, options.theme, options.colorMode, customTheme, {
    ...DEFAULT_GRID_CONFIG,
    columns: options.columns,
    showStats: options.showStats,
    showTiers: options.showTiers,
  });
  return { mode: 'grid', svg, badgeIds };
}
