import { calculateGrid, DEFAULT_GRID_CONFIG, type GridConfig } from './calculateGrid.js';
import { badgeRegistry } from './badgeInfo.js';
import { themeRegistry } from './themes/index.js';
import type { BadgeEvaluation } from '../calculators/types.js';

export interface ThemeConfig {
  bgColor?: string;
  textColor?: string;
  accentColor?: string;
  borderColor?: string;
  mutedColor?: string;
}

export type BadgeInput = string | BadgeEvaluation;

export const HEX_COLOR_REGEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

const DEFAULT_COLORS: Record<string, Required<Pick<ThemeConfig, 'bgColor' | 'textColor' | 'accentColor'>>> = {
  dark: { bgColor: '#0d1117', textColor: '#c9d1d9', accentColor: '#58a6ff' },
  light: { bgColor: '#ffffff', textColor: '#24292f', accentColor: '#0969da' },
};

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

export function generateSVG(
  earnedBadges: BadgeInput[],
  themeName: string = 'basic',
  colorMode: string = 'dark',
  customTheme?: ThemeConfig,
  gridConfig?: GridConfig
): string {
  const { ids, evaluationsById } = normalizeBadgeInputs(earnedBadges);
  const matrix = calculateGrid(ids, gridConfig);
  const theme = themeRegistry[themeName] || themeRegistry['basic']!;
  const baseColors = DEFAULT_COLORS[colorMode] || DEFAULT_COLORS.dark!;
  const safeCustom = sanitizeThemeConfig(customTheme);
  const colors = { ...baseColors, ...safeCustom };

  const styleBlock = `
  <style>
    :root {
      --badge-bg: ${colors.bgColor};
      --badge-text: ${colors.textColor};
      --badge-accent: ${colors.accentColor};
      --font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji";
    }
    .badge-label { fill: var(--badge-text); font-family: var(--font-family); font-size: 14px; font-weight: 600; }
  </style>`;

  if (matrix.badges.length === 0) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100" width="200" height="100">
  ${styleBlock}
  <rect width="200" height="100" rx="4" fill="var(--badge-bg)" />
  <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" class="badge-label">No badges yet</text>
</svg>`;
  }

  const groupStrings = matrix.badges.map((b) => {
    const meta = badgeRegistry[b.id];
    const visual = theme.badges[b.id];

    if (!meta || !visual) return '';

    const evaluation = evaluationsById.get(b.id);
    const tierSuffix = evaluation?.tier ? ` (${evaluation.tier})` : '';
    const descSuffix = evaluation?.statLabel ? ` - ${evaluation.statLabel}` : '';
    const safeTitle = escapeXml(`${meta.title}${tierSuffix}`);
    const safeDesc = escapeXml(`${meta.description}${descSuffix}`);
    const ariaLabels = `title-${meta.id} desc-${meta.id}`;

    return `
    <g transform="translate(${b.x}, ${b.y})" role="img" aria-labelledby="${ariaLabels}">
      <title id="title-${meta.id}">${safeTitle}</title>
      <desc id="desc-${meta.id}">${safeDesc}</desc>
      ${visual.graphic}
    </g>`;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${matrix.width} ${matrix.height}" width="${matrix.width}" height="${matrix.height}">
  ${styleBlock}
  ${groupStrings.join('')}
</svg>`;
}

export function generateIndividualSVGs(
  badges: BadgeInput[],
  themeName: string = 'basic',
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
