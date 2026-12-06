import { calculateGrid, DEFAULT_GRID_CONFIG, type GridConfig } from './calculateGrid.js';
import { badgeRegistry } from './badgeInfo.js';
import { themeRegistry, type BadgeRenderContext, type ThemePalette } from './themes/index.js';
import { formatTierLabel, getTierColorVar, truncateText } from './themes/utils.js';
import type { BadgeEvaluation, BadgeTier } from '../calculators/types.js';

const STAT_FOOTER_HEIGHT = 20;
const TIER_FOOTER_HEIGHT = 22;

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

export function sanitizeThemeConfig(customTheme?: ThemeConfig): ThemeConfig {
  if (!customTheme || typeof customTheme !== 'object') {
    return {};
  }

  const sanitized: ThemeConfig = {};
  if (isValidHexColor(customTheme.bgColor)) {
    sanitized.bgColor = customTheme.bgColor.trim();
  }
  if (isValidHexColor(customTheme.textColor)) {
    sanitized.textColor = customTheme.textColor.trim();
  }
  if (isValidHexColor(customTheme.accentColor)) {
    sanitized.accentColor = customTheme.accentColor.trim();
  }
  if (isValidHexColor(customTheme.borderColor)) {
    sanitized.borderColor = customTheme.borderColor.trim();
  }
  if (isValidHexColor(customTheme.mutedColor)) {
    sanitized.mutedColor = customTheme.mutedColor.trim();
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

function buildPaletteVars(palette: ThemePalette): string {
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
      --badge-locked-border: ${palette.lockedBorder};`;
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

function computeScopeId(
  themeName: string,
  colorMode: string,
  overrides: ThemeConfig,
  idsKey: string,
  showStats: boolean,
  showTiers: boolean
): string {
  const raw = `${themeName}-${colorMode}-${showStats ? 's' : 'n'}-${showTiers ? 't' : 'x'}-${idsKey}-${overrides.bgColor ?? ''}-${overrides.textColor ?? ''}-${overrides.accentColor ?? ''}-${overrides.borderColor ?? ''}-${overrides.mutedColor ?? ''}`;
  let hash = 5381;
  for (let i = 0; i < raw.length; i++) {
    hash = ((hash << 5) + hash + raw.charCodeAt(i)) >>> 0;
  }
  return `crb-${hash.toString(36)}`;
}

function buildStatStyleRule(scopeClass: string, themeName: string): string {
  const tierBase =
    themeName === 'retro-pixel' || themeName === 'blueprint'
      ? `.${scopeClass} .badge-tier-text { font-family: "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace; font-size: 8.5px; font-weight: 700; letter-spacing: 0.08em; }`
      : `.${scopeClass} .badge-tier-text { font-family: var(--font-family); font-size: 8.8px; font-weight: 800; letter-spacing: 0.08em; }`;

  if (themeName === 'retro-pixel' || themeName === 'blueprint') {
    return `.${scopeClass} .badge-stat { fill: var(--badge-muted); font-family: "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace; font-size: 9.5px; font-weight: 700; letter-spacing: 0.03em; }\n    ${tierBase}`;
  }
  if (themeName === 'high-contrast') {
    return `.${scopeClass} .badge-stat { fill: var(--badge-text); font-family: var(--font-family); font-size: 11px; font-weight: 800; font-variant-numeric: tabular-nums; }\n    ${tierBase}`;
  }
  return `.${scopeClass} .badge-stat { fill: var(--badge-muted); font-family: var(--font-family); font-size: 11px; font-weight: 600; font-variant-numeric: tabular-nums; letter-spacing: -0.01em; }\n    ${tierBase}`;
}

function renderTierGlyph(tier: BadgeTier | null, cx: number, cy: number, fill: string): string {
  if (!tier) {
    return `<circle cx="${cx}" cy="${cy}" r="1.8" fill="none" stroke="${fill}" stroke-width="1.2" />`;
  }
  if (tier === 'bronze') {
    return `<circle cx="${cx}" cy="${cy}" r="2.1" fill="${fill}" />`;
  }
  if (tier === 'silver') {
    return `<polygon points="${cx},${cy - 2.6} ${cx + 2.6},${cy} ${cx},${cy + 2.6} ${cx - 2.6},${cy}" fill="${fill}" />`;
  }
  if (tier === 'gold') {
    return `<path d="M${cx} ${cy - 3}l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9Z" fill="${fill}" />`;
  }
  return `<polygon points="${cx},${cy - 3} ${cx + 2.6},${cy - 1.3} ${cx + 2.6},${cy + 1.3} ${cx},${cy + 3} ${cx - 2.6},${cy + 1.3} ${cx - 2.6},${cy - 1.3}" fill="${fill}" />`;
}

function renderTierPill(
  tier: BadgeTier | null,
  unlocked: boolean,
  themeName: string,
  pillY: number
): string {
  const activeTier = unlocked ? tier : null;
  const colorVar = getTierColorVar(activeTier);
  const label = escapeXml(formatTierLabel(activeTier));
  const pillWidth = activeTier === 'obsidian' ? 74 : 66;
  const pillX = Math.round((140 - pillWidth) / 2);
  const rx = themeName === 'retro-pixel' ? 0 : themeName === 'blueprint' ? 2 : 7.5;
  const isHighContrast = themeName === 'high-contrast';
  const fillOpacity = isHighContrast ? '0' : unlocked ? '0.14' : '0.08';
  const strokeWidth = isHighContrast ? '1.5' : '1';
  const strokeOpacity = isHighContrast ? '1' : unlocked ? '0.42' : '0.35';
  const glyphX = pillX + 9.5;
  const centerY = pillY + 7.5;
  const textX = pillX + Math.round((pillWidth + 10) / 2);
  const shapeAttr = themeName === 'retro-pixel' ? ' shape-rendering="crispEdges"' : '';

  return `<g${shapeAttr}>
        <rect x="${pillX}" y="${pillY}" width="${pillWidth}" height="15" rx="${rx}" fill="${colorVar}" fill-opacity="${fillOpacity}" stroke="${colorVar}" stroke-opacity="${strokeOpacity}" stroke-width="${strokeWidth}" />
        ${renderTierGlyph(activeTier, glyphX, centerY, colorVar)}
        <text x="${textX}" y="${pillY + 10.6}" text-anchor="middle" class="badge-tier-text" fill="${colorVar}">${label}</text>
      </g>`;
}

export function generateSVG(
  earnedBadges: BadgeInput[],
  themeName: string = 'clay',
  colorMode: string = 'dark',
  customTheme?: ThemeConfig,
  gridConfig?: GridConfig
): string {
  const { ids, evaluationsById } = normalizeBadgeInputs(earnedBadges);
  const shouldShowStats = gridConfig?.showStats ?? evaluationsById.size > 0;
  const shouldShowTiers = gridConfig?.showTiers ?? evaluationsById.size > 0;
  const baseGrid = gridConfig ?? DEFAULT_GRID_CONFIG;
  const footerHeight =
    (shouldShowStats ? STAT_FOOTER_HEIGHT : 0) + (shouldShowTiers ? TIER_FOOTER_HEIGHT : 0);
  const effectiveGrid: GridConfig =
    footerHeight > 0
      ? {
          ...baseGrid,
          badgeHeight: baseGrid.badgeHeight + footerHeight,
        }
      : baseGrid;

  const matrix = calculateGrid(ids, effectiveGrid);
  const theme = themeRegistry[themeName] || themeRegistry['clay']!;
  const safeCustom = sanitizeThemeConfig(customTheme);
  const scopeClass = computeScopeId(
    theme.name,
    colorMode,
    safeCustom,
    ids.join(','),
    shouldShowStats,
    shouldShowTiers
  );

  const lightPalette = applyOverrides(theme.palettes.light, safeCustom);
  const darkPalette = applyOverrides(theme.palettes.dark, safeCustom);

  let cssVariablesBlock: string;
  if (colorMode === 'auto') {
    cssVariablesBlock = `
    .${scopeClass} {${buildPaletteVars(lightPalette)}
      --font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
    }
    @media (prefers-color-scheme: dark) {
      .${scopeClass} {${buildPaletteVars(darkPalette)}
      }
    }`;
  } else {
    const activePalette = colorMode === 'light' ? lightPalette : darkPalette;
    cssVariablesBlock = `
    .${scopeClass} {${buildPaletteVars(activePalette)}
      --font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
    }`;
  }

  const statRule = buildStatStyleRule(scopeClass, theme.name);

  const styleBlock = `
  <style>${cssVariablesBlock}
    .${scopeClass} .badge-label { fill: var(--badge-text); font-family: var(--font-family); font-size: 13px; font-weight: 600; }
    .${scopeClass} .badge-empty-sub { fill: var(--badge-muted); font-family: var(--font-family); font-size: 11px; font-weight: 400; }
    ${statRule}${theme.extraStyles ?? ''}
  </style>`;

  if (matrix.badges.length === 0) {
    const emptyContent =
      theme.renderEmptyState?.() ??
      `<rect x="0.5" y="0.5" width="239" height="99" rx="10" fill="var(--badge-bg)" stroke="var(--badge-border)" stroke-width="1" />
  <text x="120" y="45" text-anchor="middle" class="badge-label">No badges unlocked yet</text>
  <text x="120" y="65" text-anchor="middle" class="badge-empty-sub">Push commits or enable show_locked</text>`;

    return `<svg xmlns="http://www.w3.org/2000/svg" class="${scopeClass}" viewBox="0 0 240 100" width="240" height="100" role="img" aria-label="No badges unlocked yet">
  ${styleBlock}
  ${emptyContent}
</svg>`;
  }

  const isMonospaceTheme = theme.name === 'retro-pixel' || theme.name === 'blueprint';

  const groupStrings = matrix.badges.map((b) => {
    const meta = badgeRegistry[b.id];
    if (!meta) return '';

    const evaluation = evaluationsById.get(b.id);
    const ctx: BadgeRenderContext = {
      id: meta.id,
      scopeId: scopeClass,
      title: meta.title,
      description: meta.description,
      tier: evaluation ? evaluation.tier : 'bronze',
      unlocked: evaluation ? evaluation.unlocked : true,
      statLabel: evaluation ? evaluation.statLabel : meta.description,
      progress: evaluation ? evaluation.progress : { current: 1, target: 1 },
      showTiers: shouldShowTiers,
    };

    const safeTitle = escapeXml(meta.title);
    const safeDesc = escapeXml(meta.description);
    const ariaLabels = `title-${meta.id} desc-${meta.id}`;
    const rawStat = isMonospaceTheme ? ctx.statLabel.toUpperCase() : ctx.statLabel;
    const safeStat = escapeXml(truncateText(rawStat, 21));
    const statFillAttr = ctx.unlocked ? '' : ' fill="var(--badge-locked-text)"';
    const statFooter = shouldShowStats
      ? `\n      <text x="70" y="155" text-anchor="middle" class="badge-stat"${statFillAttr}>${safeStat}</text>`
      : '';
    const tierPillY = shouldShowStats ? 162 : 145;
    const tierFooter = shouldShowTiers
      ? `\n      ${renderTierPill(ctx.tier, ctx.unlocked, theme.name, tierPillY)}`
      : '';

    return `
    <g transform="translate(${b.x}, ${b.y})" role="img" aria-labelledby="${ariaLabels}">
      <title id="title-${meta.id}">${safeTitle}</title>
      <desc id="desc-${meta.id}">${safeDesc}</desc>
      ${theme.renderCard(ctx)}${statFooter}${tierFooter}
    </g>`;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" class="${scopeClass}" viewBox="0 0 ${matrix.width} ${matrix.height}" width="${matrix.width}" height="${matrix.height}">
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
    if (badgeRegistry[id] === undefined || seen.has(id)) {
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

export function buildBadgesMarkdown(
  outputMode: 'grid' | 'individual',
  relativeOutputPath: string,
  badgeIds: string[]
): string {
  const normalizedPath = relativeOutputPath.replace(/\\/g, '/').replace(/^\.\//, '');

  if (outputMode === 'grid') {
    return `![GitHub Achievement Badges](./${normalizedPath})`;
  }

  const cleanDir = normalizedPath.replace(/\/+$/, '');
  if (badgeIds.length === 0) {
    return `![GitHub Achievement Badges](./${cleanDir}/empty.svg)`;
  }

  return badgeIds
    .map((id) => {
      const title = badgeRegistry[id]?.title ?? id;
      return `<img src="./${cleanDir}/${id}.svg" alt="${escapeXml(title)}" />`;
    })
    .join(' ');
}
