import type { BadgeSortBy } from '../calculators/types.js';
import {
  badgeRegistry,
  hasOwnKey,
  type ReadmePlacement,
  type SavedBadgeConfig,
  type ThemeConfig,
} from '../renderer/index.js';
import {
  VALID_COLOR_MODES,
  VALID_OUTPUT_MODES,
  VALID_SORT_BY,
  parseEnumValue,
  parsePositiveInt,
  resolveThemeName,
  sanitizeThemeConfig,
  splitBadgeIds,
  type ColorMode,
  type OutputMode,
} from '../config.js';

export interface GithubAppEnv {
  appId: string;
  appSlug: string;
  privateKey: string;
  clientId: string;
  clientSecret: string;
  webhookSecret: string;
  sessionSecret: string;
}

export interface NormalizedBadgeSyncConfig {
  theme: string;
  colorMode: ColorMode;
  columns: number;
  sortBy: BadgeSortBy;
  showLocked: boolean;
  showStats: boolean;
  showTiers: boolean;
  outputMode: OutputMode;
  maxBadges: number | null;
  excludeBadges: string[];
  customTheme: ThemeConfig;
  placement: ReadmePlacement;
}

const VALID_PLACEMENTS: ReadonlySet<ReadmePlacement> = new Set(['bottom', 'top', 'after-heading']);

export function normalizePrivateKey(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.includes('-----BEGIN')) {
    return trimmed.replace(/\\n/g, '\n');
  }
  try {
    const decoded = Buffer.from(trimmed, 'base64').toString('utf-8');
    if (decoded.includes('-----BEGIN')) return decoded;
  } catch {
    return trimmed;
  }
  return trimmed;
}

export function normalizeAppSlug(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  return (
    trimmed
      .replace(/^https?:\/\/(?:www\.)?github\.com/i, '')
      .replace(/^\/+/, '')
      .replace(/^apps\//i, '')
      .split(/[/?#]/)[0]
      ?.trim() ?? ''
  );
}

function readTrimmedEnv(key: string): string {
  return process.env[key]?.trim() ?? '';
}

export function getGithubAppEnv(): GithubAppEnv | null {
  const appId = readTrimmedEnv('GITHUB_APP_ID');
  const appSlug = normalizeAppSlug(readTrimmedEnv('GITHUB_APP_SLUG'));
  const rawPrivateKey = readTrimmedEnv('GITHUB_APP_PRIVATE_KEY');
  const clientId = readTrimmedEnv('GITHUB_APP_CLIENT_ID');
  const clientSecret = readTrimmedEnv('GITHUB_APP_CLIENT_SECRET');
  const sessionSecret = readTrimmedEnv('SESSION_SECRET') || clientSecret;

  if (![appId, appSlug, rawPrivateKey, clientId, clientSecret, sessionSecret].every(Boolean)) {
    return null;
  }

  return {
    appId,
    appSlug,
    privateKey: normalizePrivateKey(rawPrivateKey),
    clientId,
    clientSecret,
    webhookSecret: readTrimmedEnv('GITHUB_APP_WEBHOOK_SECRET'),
    sessionSecret,
  };
}

function sanitizeExcludeList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter((id): id is string => typeof id === 'string' && hasOwnKey(badgeRegistry, id)))];
}

export function normalizeSyncConfig(input?: SavedBadgeConfig | null): NormalizedBadgeSyncConfig {
  const cfg = input ?? {};
  return {
    theme: resolveThemeName(cfg.theme, 'clay'),
    colorMode: parseEnumValue(cfg.colorMode, VALID_COLOR_MODES, 'dark'),
    columns: parsePositiveInt(cfg.columns, { min: 1, max: 8 }) ?? 6,
    sortBy: parseEnumValue(cfg.sortBy, VALID_SORT_BY, 'tier'),
    showLocked: Boolean(cfg.showLocked),
    showStats: cfg.showStats !== false,
    showTiers: cfg.showTiers !== false,
    outputMode: parseEnumValue(cfg.outputMode, VALID_OUTPUT_MODES, 'grid'),
    maxBadges: parsePositiveInt(cfg.maxBadges, { min: 1, max: 30 }),
    excludeBadges: sanitizeExcludeList(cfg.excludeBadges),
    customTheme: sanitizeThemeConfig(cfg.customTheme as Record<string, unknown> | undefined),
    placement: parseEnumValue(cfg.placement, VALID_PLACEMENTS, 'bottom'),
  };
}

export function toCompactSavedConfig(config: NormalizedBadgeSyncConfig): SavedBadgeConfig {
  return {
    theme: config.theme,
    colorMode: config.colorMode,
    placement: config.placement,
    ...(config.columns !== 6 ? { columns: config.columns } : {}),
    ...(config.sortBy !== 'tier' ? { sortBy: config.sortBy } : {}),
    ...(config.showLocked ? { showLocked: true } : {}),
    ...(!config.showStats ? { showStats: false } : {}),
    ...(!config.showTiers ? { showTiers: false } : {}),
    ...(config.outputMode !== 'grid' ? { outputMode: config.outputMode } : {}),
    ...(config.maxBadges !== null ? { maxBadges: config.maxBadges } : {}),
    ...(config.excludeBadges.length > 0 ? { excludeBadges: config.excludeBadges } : {}),
    ...(Object.keys(config.customTheme).length > 0 ? { customTheme: config.customTheme } : {}),
  };
}

export function parseConfigFromSearchParams(params: URLSearchParams): NormalizedBadgeSyncConfig {
  const customTheme = sanitizeThemeConfig({
    bgColor: params.get('bgColor') ?? undefined,
    textColor: params.get('textColor') ?? undefined,
    accentColor: params.get('accentColor') ?? undefined,
  });

  const columns = parsePositiveInt(params.get('columns'), { min: 1, max: 8 });
  const maxBadges = parsePositiveInt(params.get('maxBadges'), { min: 1, max: 30 });

  return normalizeSyncConfig({
    theme: params.get('theme') ?? 'clay',
    colorMode: parseEnumValue(params.get('colorMode'), VALID_COLOR_MODES, 'dark'),
    columns: columns ?? 6,
    sortBy: parseEnumValue(params.get('sortBy'), VALID_SORT_BY, 'tier'),
    showLocked: params.get('showLocked') === 'true',
    showStats: params.get('showStats') !== 'false',
    showTiers: params.get('showTiers') !== 'false',
    outputMode: parseEnumValue(params.get('outputMode'), VALID_OUTPUT_MODES, 'grid'),
    maxBadges,
    excludeBadges: splitBadgeIds(params.get('exclude')),
    customTheme,
    placement: parseEnumValue(params.get('placement'), VALID_PLACEMENTS, 'bottom'),
  });
}
