import { calculateGrid, DEFAULT_GRID_CONFIG, type GridConfig } from './calculateGrid.js';
import { badgeRegistry } from './badgeInfo.js';
import { DEFAULT_THEME, themeRegistry, type BadgeRenderContext, type ThemePalette } from './themes/index.js';
import {
  TIER_MATERIALS_DARK,
  TIER_MATERIALS_LIGHT,
  buildTierMaterialVars,
} from './themes/tierMaterials.js';
import { getOwn, hasOwnKey, truncateText } from './themes/utils.js';
import type { BadgeEvaluation } from '../calculators/types.js';

const STAT_FOOTER_HEIGHT = 24;
export const DEFAULT_SVG_SCALE = 0.763;

export interface ThemeConfig {
  bgColor?: string;
  textColor?: string;
  accentColor?: string;
  borderColor?: string;
  mutedColor?: string;
}

export type BadgeInput = string | BadgeEvaluation;

export const HEX_COLOR_REGEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isValidHexColor(value: unknown): value is string {
  return typeof value === 'string' && HEX_COLOR_REGEX.test(value.trim());
}

const THEME_CONFIG_KEYS: ReadonlyArray<keyof ThemeConfig> = [
  'bgColor',
  'textColor',
  'accentColor',
  'borderColor',
  'mutedColor',
];

export function sanitizeThemeConfig(customTheme?: ThemeConfig): ThemeConfig {
  if (!customTheme || typeof customTheme !== 'object') return {};

  const sanitized: ThemeConfig = {};
  for (const key of THEME_CONFIG_KEYS) {
    const value = customTheme[key];
    if (isValidHexColor(value)) {
      sanitized[key] = value.trim();
    }
  }
  return sanitized;
}

function applyOverrides(palette: ThemePalette, overrides: ThemeConfig): ThemePalette {
  return {
    ...palette,
    bg: overrides.bgColor ?? palette.bg,
    text: overrides.textColor ?? palette.text,
    accent: overrides.accentColor ?? palette.accent,
    border: overrides.borderColor ?? palette.border,
    muted: overrides.mutedColor ?? palette.muted,
  };
}

function buildPaletteVars(palette: ThemePalette, mode: 'light' | 'dark'): string {
  const tierVars = buildTierMaterialVars(
    mode === 'light' ? TIER_MATERIALS_LIGHT : TIER_MATERIALS_DARK
  );
  return `
      --badge-bg: ${palette.bg};
      --badge-surface: ${palette.surface};
      --badge-border: ${palette.border};
      --badge-text: ${palette.text};
      --badge-muted: ${palette.muted};
      --badge-accent: ${palette.accent};
      --tier-bronze: ${palette.bronze};
      --tier-silver: ${palette.silver};
      --tier-gold: ${palette.gold};
      --tier-obsidian: ${palette.obsidian};
      --badge-locked-bg: ${palette.lockedBg};
      --badge-locked-text: ${palette.lockedText};
      --badge-locked-border: ${palette.lockedBorder};${tierVars}`;
}

function normalizeBadgeInputs(inputs: BadgeInput[]): {
  ids: string[];
  evaluationsById: Map<string, BadgeEvaluation>;
} {
  const ids: string[] = [];
  const evaluationsById = new Map<string, BadgeEvaluation>();

  for (const item of inputs) {
    if (typeof item === 'string') {
      ids.push(item);
    } else {
      ids.push(item.id);
      evaluationsById.set(item.id, item);
    }
  }

  return { ids, evaluationsById };
}

function computeScopeId(params: {
  themeName: string;
  colorMode: string;
  overrides: ThemeConfig;
  idsKey: string;
  showStats: boolean;
  showTiers: boolean;
}): string {
  const { themeName, colorMode, overrides, idsKey, showStats, showTiers } = params;
  const raw = `${themeName}-${colorMode}-${showStats ? 's' : 'n'}-${showTiers ? 't' : 'x'}-${idsKey}-${overrides.bgColor ?? ''}-${overrides.textColor ?? ''}-${overrides.accentColor ?? ''}-${overrides.borderColor ?? ''}-${overrides.mutedColor ?? ''}`;
  let hash = 5381;
  for (let i = 0; i < raw.length; i++) {
    hash = ((hash << 5) + hash + raw.charCodeAt(i)) >>> 0;
  }
  return `crb-${hash.toString(36)}`;
}

function buildCssVariablesBlock(
  scopeClass: string,
  colorMode: string,
  lightPalette: ThemePalette,
  darkPalette: ThemePalette
): string {
  const fontVar = '--font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;';
  if (colorMode === 'auto') {
    return `
    .${scopeClass} {${buildPaletteVars(lightPalette, 'light')}
      ${fontVar}
    }
    @media (prefers-color-scheme: dark) {
      .${scopeClass} {${buildPaletteVars(darkPalette, 'dark')}
      }
    }`;
  }
  const activeMode = colorMode === 'light' ? 'light' : 'dark';
  const activePalette = activeMode === 'light' ? lightPalette : darkPalette;
  return `
    .${scopeClass} {${buildPaletteVars(activePalette, activeMode)}
      ${fontVar}
    }`;
}

function renderEmptySvg(scopeClass: string, styleBlock: string, customEmpty?: string): string {
  const emptyContent =
    customEmpty ??
    `<rect x="0.5" y="0.5" width="239" height="99" rx="10" fill="var(--badge-bg)" stroke="var(--badge-border)" stroke-width="1" />
  <text x="120" y="45" text-anchor="middle" class="badge-label">No badges unlocked yet</text>
  <text x="120" y="65" text-anchor="middle" class="badge-empty-sub">Push commits or enable show_locked</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" class="${scopeClass}" viewBox="0 0 240 100" width="240" height="100" role="img" aria-label="No badges unlocked yet">
  ${styleBlock}
  ${emptyContent}
</svg>`;
}

function renderBadgeGroup(params: {
  id: string;
  x: number;
  y: number;
  scopeClass: string;
  theme: typeof DEFAULT_THEME;
  evaluation: BadgeEvaluation | undefined;
  showStats: boolean;
  showTiers: boolean;
  hasCustomBg: boolean;
}): string {
  const meta = getOwn(badgeRegistry, params.id);
  if (!meta) return '';

  const { evaluation, scopeClass, theme } = params;
  const ctx: BadgeRenderContext = {
    id: meta.id,
    scopeId: scopeClass,
    title: meta.title,
    description: meta.description,
    tier: evaluation ? evaluation.tier : 'base',
    unlocked: evaluation ? evaluation.unlocked : true,
    statLabel: evaluation ? evaluation.statLabel : meta.description,
    progress: evaluation ? evaluation.progress : { current: 1, target: 1 },
    showTiers: params.showTiers,
    hasCustomBg: params.hasCustomBg,
  };

  const isMonospace = theme.name === 'retro-pixel' || theme.name === 'blueprint';
  const rawStat = isMonospace ? ctx.statLabel.toUpperCase() : ctx.statLabel;
  const safeStat = escapeXml(truncateText(rawStat, 20));
  const statFillAttr = ctx.unlocked ? '' : ' fill="var(--badge-locked-text)"';
  const statFooter = params.showStats
    ? `\n      <text x="70" y="158" text-anchor="middle" class="badge-stat"${statFillAttr}>${safeStat}</text>`
    : '';

  return `
    <g transform="translate(${params.x}, ${params.y})" role="img" aria-labelledby="title-${meta.id} desc-${meta.id}">
      <title id="title-${meta.id}">${escapeXml(meta.title)}</title>
      <desc id="desc-${meta.id}">${escapeXml(meta.description)}</desc>
      ${theme.renderCard(ctx)}${statFooter}
    </g>`;
}

function buildStatStyleRule(scopeClass: string, themeName: string): string {
  if (themeName === 'retro-pixel' || themeName === 'blueprint') {
    return `.${scopeClass} .badge-stat { fill: var(--badge-muted); font-family: "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace; font-size: 11px; font-weight: 700; letter-spacing: 0.02em; }`;
  }
  if (themeName === 'high-contrast') {
    return `.${scopeClass} .badge-stat { fill: var(--badge-text); font-family: var(--font-family); font-size: 13.5px; font-weight: 800; font-variant-numeric: tabular-nums; letter-spacing: -0.015em; }`;
  }
  return `.${scopeClass} .badge-stat { fill: var(--badge-muted); font-family: var(--font-family); font-size: 13.5px; font-weight: 600; font-variant-numeric: tabular-nums; letter-spacing: -0.015em; }`;
}

function resolveDisplayDimensions(width: number, height: number, rawScale: number | undefined) {
  const scale = rawScale !== undefined && Number.isFinite(rawScale) && rawScale > 0
    ? rawScale
    : DEFAULT_SVG_SCALE;
  return {
    displayWidth: Math.max(1, Math.round(width * scale)),
    displayHeight: Math.max(1, Math.round(height * scale)),
  };
}

function buildSvgStyleBlock(
  scopeClass: string,
  colorMode: string,
  theme: typeof DEFAULT_THEME,
  safeCustom: ThemeConfig
): string {
  const cssVariablesBlock = buildCssVariablesBlock(
    scopeClass,
    colorMode,
    applyOverrides(theme.palettes.light, safeCustom),
    applyOverrides(theme.palettes.dark, safeCustom)
  );
  return `
  <style>${cssVariablesBlock}
    .${scopeClass} .badge-label { fill: var(--badge-text); font-family: var(--font-family); font-size: 13px; font-weight: 600; }
    .${scopeClass} .badge-empty-sub { fill: var(--badge-muted); font-family: var(--font-family); font-size: 11px; font-weight: 400; }
    ${buildStatStyleRule(scopeClass, theme.name)}${theme.extraStyles ?? ''}
  </style>`;
}

export function generateSVG(
  earnedBadges: BadgeInput[],
  themeName: string = 'clay',
  colorMode: string = 'dark',
  customTheme?: ThemeConfig,
  gridConfig?: GridConfig
): string {
  const { ids, evaluationsById } = normalizeBadgeInputs(earnedBadges);
  const baseGrid = gridConfig ?? DEFAULT_GRID_CONFIG;
  const shouldShowStats = baseGrid.showStats ?? evaluationsById.size > 0;
  const shouldShowTiers = baseGrid.showTiers ?? evaluationsById.size > 0;
  const effectiveGrid: GridConfig = shouldShowStats
    ? { ...baseGrid, badgeHeight: baseGrid.badgeHeight + STAT_FOOTER_HEIGHT }
    : baseGrid;

  const matrix = calculateGrid(ids, effectiveGrid);
  const theme = getOwn(themeRegistry, themeName) ?? DEFAULT_THEME;
  const safeCustom = sanitizeThemeConfig(customTheme);
  const scopeClass = computeScopeId({
    themeName: theme.name,
    colorMode,
    overrides: safeCustom,
    idsKey: ids.join(','),
    showStats: shouldShowStats,
    showTiers: shouldShowTiers,
  });
  const styleBlock = buildSvgStyleBlock(scopeClass, colorMode, theme, safeCustom);

  if (matrix.badges.length === 0) {
    return renderEmptySvg(scopeClass, styleBlock, theme.renderEmptyState?.());
  }

  const hasCustomBg = Boolean(safeCustom.bgColor);
  const groupStrings = matrix.badges.map((b) =>
    renderBadgeGroup({
      id: b.id,
      x: b.x,
      y: b.y,
      scopeClass,
      theme,
      evaluation: evaluationsById.get(b.id),
      showStats: shouldShowStats,
      showTiers: shouldShowTiers,
      hasCustomBg,
    })
  );

  const { displayWidth, displayHeight } = resolveDisplayDimensions(
    matrix.width,
    matrix.height,
    baseGrid.scale
  );

  return `<svg xmlns="http://www.w3.org/2000/svg" class="${scopeClass}" viewBox="0 0 ${matrix.width} ${matrix.height}" width="${displayWidth}" height="${displayHeight}">
  ${styleBlock}
  ${groupStrings.join('')}
</svg>`;
}

export function generateIndividualSVGs(
  badges: BadgeInput[],
  themeName: string = 'clay',
  colorMode: string = 'dark',
  customTheme?: ThemeConfig,
  gridConfig: GridConfig = DEFAULT_GRID_CONFIG
): Record<string, string> {
  const result: Record<string, string> = {};
  const seen = new Set<string>();

  for (const badge of badges) {
    const id = typeof badge === 'string' ? badge : badge.id;
    if (!hasOwnKey(badgeRegistry, id) || seen.has(id)) {
      continue;
    }
    seen.add(id);
    result[`${id}.svg`] = generateSVG([badge], themeName, colorMode, customTheme, {
      ...gridConfig,
      columns: 1,
    });
  }

  return result;
}

export const README_BADGES_REPO_URL = 'https://github.com/kbtale/cool-readme-badges';
export const README_BADGES_TITLE = 'My Cool Badges';
export const README_BADGES_COMMENT =
  '<!-- These badges correspond to Cool Readme Badges. Visit https://github.com/kbtale/cool-readme-badges for more information. -->';

const README_TITLE_DARK_URL =
  'https://raw.githubusercontent.com/kbtale/cool-readme-badges/main/assets/readme-title-dark.svg';
const README_TITLE_LIGHT_URL =
  'https://raw.githubusercontent.com/kbtale/cool-readme-badges/main/assets/readme-title-light.svg';

function buildReadmeHeaderBlock(): string {
  return [
    README_BADGES_COMMENT,
    '<h2 align="center">',
    `  <a href="${README_BADGES_REPO_URL}" title="Cool Readme Badges">`,
    '    <picture>',
    `      <source media="(prefers-color-scheme: dark)" srcset="${README_TITLE_DARK_URL}" />`,
    `      <source media="(prefers-color-scheme: light)" srcset="${README_TITLE_LIGHT_URL}" />`,
    `      <img src="${README_TITLE_LIGHT_URL}" alt="${README_BADGES_TITLE}" width="210" height="34" />`,
    '    </picture>',
    '  </a>',
    '</h2>',
  ].join('\n');
}

export function buildBadgesMarkdown(
  outputMode: 'grid' | 'individual',
  relativeOutputPath: string,
  badgeIds: string[]
): string {
  const normalizedPath = relativeOutputPath.replace(/\\/g, '/').replace(/^\.\//, '');
  const header = buildReadmeHeaderBlock();

  if (outputMode === 'grid') {
    return `${header}\n<p align="center">\n  <img src="./${normalizedPath}" alt="GitHub Achievement Badges" />\n</p>`;
  }

  const cleanDir = normalizedPath.replace(/\/+$/, '');
  if (badgeIds.length === 0) {
    return `${header}\n<p align="center">\n  <img src="./${cleanDir}/empty.svg" alt="GitHub Achievement Badges" />\n</p>`;
  }

  const imgs = badgeIds
    .map((id) => {
      const title = getOwn(badgeRegistry, id)?.title ?? id;
      return `  <img src="./${cleanDir}/${id}.svg" alt="${escapeXml(title)}" />`;
    })
    .join('\n');

  return `${header}\n<p align="center">\n${imgs}\n</p>`;
}
