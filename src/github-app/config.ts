import type { BadgeSortBy } from '../calculators/types.js';
import {
  badgeRegistry,
  isValidHexColor,
  themeRegistry,
  type ReadmePlacement,
  type SavedBadgeConfig,
  type ThemeConfig,
} from '../renderer/index.js';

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
  colorMode: 'dark' | 'light' | 'auto';
  columns: number;
  sortBy: BadgeSortBy;
  showLocked: boolean;
  showStats: boolean;
  showTiers: boolean;
  outputMode: 'grid' | 'individual';
  maxBadges: number | null;
  excludeBadges: string[];
  customTheme: ThemeConfig;
  placement: ReadmePlacement;
}

const VALID_COLOR_MODES = new Set(['dark', 'light', 'auto']);
const VALID_SORT_BY = new Set<BadgeSortBy>(['default', 'tier', 'category']);
const VALID_OUTPUT_MODES = new Set(['grid', 'individual']);
const VALID_PLACEMENTS = new Set<ReadmePlacement>(['bottom', 'top', 'after-heading']);

export function normalizePrivateKey(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.includes('-----BEGIN')) {
    return trimmed.replace(/\\n/g, '\n');
  }
  try {
    const decoded = Buffer.from(trimmed, 'base64').toString('utf-8');
    if (decoded.includes('-----BEGIN')) {
      return decoded;
    }
  } catch {
    return trimmed;
  }
  return trimmed;
}

export function normalizeAppSlug(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    return '';
  }

  const withoutOrigin = trimmed
    .replace(/^https?:\/\/(?:www\.)?github\.com/i, '')
    .replace(/^\/+/, '');
  const withoutAppsPrefix = withoutOrigin.replace(/^apps\//i, '');
  const slug = withoutAppsPrefix.split(/[/?#]/)[0]?.trim() ?? '';
  return slug;
}

export function getGithubAppEnv(): GithubAppEnv | null {
  const appId = process.env.GITHUB_APP_ID?.trim();
  const appSlug = normalizeAppSlug(process.env.GITHUB_APP_SLUG ?? '');
  const rawPrivateKey = process.env.GITHUB_APP_PRIVATE_KEY?.trim();
  const clientId = process.env.GITHUB_APP_CLIENT_ID?.trim();
  const clientSecret = process.env.GITHUB_APP_CLIENT_SECRET?.trim();
  const webhookSecret = process.env.GITHUB_APP_WEBHOOK_SECRET?.trim() ?? '';
  const sessionSecret = process.env.SESSION_SECRET?.trim() || clientSecret || '';

  if (!appId || !appSlug || !rawPrivateKey || !clientId || !clientSecret || !sessionSecret) {
    return null;
  }

  return {
    appId,
    appSlug,
    privateKey: normalizePrivateKey(rawPrivateKey),
    clientId,
    clientSecret,
    webhookSecret,
    sessionSecret,
  };
}

export function normalizeSyncConfig(input?: SavedBadgeConfig | null): NormalizedBadgeSyncConfig {
  const rawTheme = input?.theme ?? 'clay';
  const theme = themeRegistry[rawTheme] ? rawTheme : 'clay';

  const rawColorMode = input?.colorMode ?? 'dark';
  const colorMode = VALID_COLOR_MODES.has(rawColorMode)
    ? (rawColorMode as 'dark' | 'light' | 'auto')
    : 'dark';

  const parsedCols = typeof input?.columns === 'number' ? Math.round(input.columns) : 6;
  const columns = Number.isFinite(parsedCols) && parsedCols >= 1 && parsedCols <= 8 ? parsedCols : 6;

  const rawSort = input?.sortBy ?? 'tier';
  const sortBy = VALID_SORT_BY.has(rawSort) ? rawSort : 'tier';

  const showLocked = Boolean(input?.showLocked);
  const showStats = input?.showStats !== false;
  const showTiers = input?.showTiers !== false;

  const rawOutput = input?.outputMode ?? 'grid';
  const outputMode = VALID_OUTPUT_MODES.has(rawOutput)
    ? (rawOutput as 'grid' | 'individual')
    : 'grid';

  const rawMax = input?.maxBadges;
  const maxBadges =
    typeof rawMax === 'number' && Number.isFinite(rawMax) && rawMax > 0 && rawMax <= 30
      ? Math.round(rawMax)
      : null;

  const excludeBadges = Array.isArray(input?.excludeBadges)
    ? [...new Set(input.excludeBadges.filter((id) => typeof id === 'string' && Boolean(badgeRegistry[id])))]
    : [];

  const customTheme: ThemeConfig = {};
  if (input?.customTheme && typeof input.customTheme === 'object') {
    const keys: Array<keyof ThemeConfig> = [
      'bgColor',
      'textColor',
      'accentColor',
      'borderColor',
      'mutedColor',
    ];
    for (const key of keys) {
      const value = input.customTheme[key];
      if (isValidHexColor(value)) {
        customTheme[key] = value.trim();
      }
    }
  }

  const rawPlacement = input?.placement ?? 'bottom';
  const placement = VALID_PLACEMENTS.has(rawPlacement) ? rawPlacement : 'bottom';

  return {
    theme,
    colorMode,
    columns,
    sortBy,
    showLocked,
    showStats,
    showTiers,
    outputMode,
    maxBadges,
    excludeBadges,
    customTheme,
    placement,
  };
}

export function toCompactSavedConfig(config: NormalizedBadgeSyncConfig): SavedBadgeConfig {
  const compact: SavedBadgeConfig = {
    theme: config.theme,
    colorMode: config.colorMode,
    placement: config.placement,
  };

  if (config.columns !== 6) compact.columns = config.columns;
  if (config.sortBy !== 'tier') compact.sortBy = config.sortBy;
  if (config.showLocked) compact.showLocked = true;
  if (!config.showStats) compact.showStats = false;
  if (!config.showTiers) compact.showTiers = false;
  if (config.outputMode !== 'grid') compact.outputMode = config.outputMode;
  if (config.maxBadges !== null) compact.maxBadges = config.maxBadges;
  if (config.excludeBadges.length > 0) compact.excludeBadges = config.excludeBadges;
  if (Object.keys(config.customTheme).length > 0) compact.customTheme = config.customTheme;

  return compact;
}

export function parseConfigFromSearchParams(params: URLSearchParams): NormalizedBadgeSyncConfig {
  const customTheme: ThemeConfig = {};
  const bg = params.get('bgColor');
  const text = params.get('textColor');
  const accent = params.get('accentColor');
  if (bg && isValidHexColor(bg)) customTheme.bgColor = bg.trim();
  if (text && isValidHexColor(text)) customTheme.textColor = text.trim();
  if (accent && isValidHexColor(accent)) customTheme.accentColor = accent.trim();

  const excludeParam = params.get('exclude') ?? '';
  const excludeBadges = excludeParam
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  const columnsRaw = Number.parseInt(params.get('columns') ?? '6', 10);
  const maxRaw = params.get('maxBadges') ? Number.parseInt(params.get('maxBadges')!, 10) : null;

  return normalizeSyncConfig({
    theme: params.get('theme') ?? 'clay',
    colorMode: (params.get('colorMode') ?? 'dark') as 'dark' | 'light' | 'auto',
    columns: Number.isFinite(columnsRaw) ? columnsRaw : 6,
    sortBy: (params.get('sortBy') ?? 'tier') as BadgeSortBy,
    showLocked: params.get('showLocked') === 'true',
    showStats: params.get('showStats') !== 'false',
    showTiers: params.get('showTiers') !== 'false',
    outputMode: (params.get('outputMode') ?? 'grid') as 'grid' | 'individual',
    maxBadges: maxRaw !== null && Number.isFinite(maxRaw) ? maxRaw : null,
    excludeBadges,
    customTheme,
    placement: (params.get('placement') ?? 'bottom') as ReadmePlacement,
  });
}
