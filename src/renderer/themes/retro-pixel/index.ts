import { renderPixelIcon } from '../../icons/pixelIcons.js';
import type { BadgeRenderContext, BadgeTheme } from '../types.js';
import type { MetallicTier } from '../tierMaterials.js';
import { escapeSvgText, getProgressRatio, resolveActiveTier, truncateText } from '../utils.js';

interface PixelFramePalette {
  bgFill: string;
  surfaceFill: string;
  borderFill: string;
  hiFill: string;
  loFill: string;
  ditherFill: string;
  ditherStyle?: string;
}

const TIER_EXTRA_DITHER: Partial<Record<MetallicTier, string>> = {
  obsidian:
    '<rect x="12" y="12" width="4" height="4" style="fill: var(--t-obsidian-sheen-a)" opacity="0.72" /><rect x="16" y="8" width="4" height="4" fill="#ffffff" opacity="0.52" /><rect x="124" y="12" width="4" height="4" style="fill: var(--t-obsidian-sheen-b)" opacity="0.68" /><rect x="12" y="124" width="4" height="4" style="fill: var(--t-obsidian-sheen-b)" opacity="0.68" /><rect x="124" y="124" width="4" height="4" style="fill: var(--t-obsidian-sheen-a)" opacity="0.72" /><rect x="120" y="128" width="4" height="4" style="fill: var(--t-obsidian-border)" opacity="0.6" />',
  gold:
    '<rect x="12" y="8" width="4" height="4" fill="#ffffff" opacity="0.55" /><rect x="8" y="12" width="4" height="4" fill="#ffffff" opacity="0.55" /><rect x="124" y="12" width="4" height="4" style="fill: var(--t-gold-sheen-a)" opacity="0.5" />',
};

function renderPixelCardFrame(palette: PixelFramePalette): string {
  const { bgFill, surfaceFill, borderFill, hiFill, loFill, ditherFill, ditherStyle = '' } = palette;
  return `
    <g shape-rendering="crispEdges">
      <rect x="4" y="0" width="132" height="140" fill="${borderFill}" />
      <rect x="0" y="4" width="140" height="132" fill="${borderFill}" />
      <rect x="4" y="4" width="132" height="132" fill="${bgFill}" />
      <rect x="8" y="4" width="124" height="4" fill="${hiFill}" />
      <rect x="4" y="8" width="4" height="124" fill="${hiFill}" />
      <rect x="8" y="132" width="124" height="4" fill="${loFill}" />
      <rect x="132" y="8" width="4" height="124" fill="${loFill}" />
      <rect x="8" y="8" width="4" height="4" fill="${ditherFill}" />
      <rect x="128" y="8" width="4" height="4" fill="${ditherFill}" />
      <rect x="8" y="128" width="4" height="4" fill="${ditherFill}" />
      <rect x="128" y="128" width="4" height="4" fill="${ditherFill}" />
      ${ditherStyle}
      <rect x="16" y="12" width="108" height="4" fill="${loFill}" />
      <rect x="16" y="12" width="4" height="84" fill="${loFill}" />
      <rect x="20" y="92" width="104" height="4" fill="${hiFill}" />
      <rect x="120" y="16" width="4" height="80" fill="${hiFill}" />
      <rect x="20" y="16" width="100" height="76" fill="${surfaceFill}" />
      <rect x="24" y="20" width="4" height="4" fill="${ditherFill}" />
      <rect x="112" y="20" width="4" height="4" fill="${ditherFill}" />
      <rect x="24" y="84" width="4" height="4" fill="${ditherFill}" />
      <rect x="112" y="84" width="4" height="4" fill="${ditherFill}" />
    </g>`;
}

function renderRetroPixelCard(ctx: BadgeRenderContext): string {
  const safeTitle = escapeSvgText(truncateText(ctx.title.toUpperCase(), 16));

  if (!ctx.unlocked) {
    const sprite = renderPixelIcon(ctx.id, 4, true);
    const ratio = getProgressRatio(ctx.progress);
    const filledSegments = Math.max(1, Math.round(ratio * 7));
    const segments = Array.from({ length: 7 }, (_, idx) => {
      const segFill = idx < filledSegments ? 'var(--badge-locked-text)' : 'var(--badge-locked-border)';
      return `<rect x="${16 + idx * 16}" y="100" width="12" height="4" fill="${segFill}" />`;
    }).join('');

    return `
      ${renderPixelCardFrame({
        bgFill: 'var(--badge-locked-bg)',
        surfaceFill: 'var(--badge-locked-bg)',
        borderFill: 'var(--badge-locked-border)',
        hiFill: 'var(--badge-locked-border)',
        loFill: 'var(--badge-locked-border)',
        ditherFill: 'var(--badge-locked-border)',
      })}
      <g transform="translate(36, 20)" style="color: var(--badge-locked-text);" opacity="0.5" shape-rendering="crispEdges">${sprite}</g>
      <g shape-rendering="crispEdges">${segments}</g>
      <text x="70" y="122" text-anchor="middle" class="pixel-title" fill="var(--badge-locked-text)">${safeTitle}</text>`;
  }

  const sprite = renderPixelIcon(ctx.id, 4, false);
  const activeTier = resolveActiveTier(ctx);

  if (activeTier) {
    return `
      ${renderPixelCardFrame({
        bgFill: `var(--t-${activeTier}-mid)`,
        surfaceFill: `var(--t-${activeTier}-hi)`,
        borderFill: `var(--t-${activeTier}-border)`,
        hiFill: `var(--t-${activeTier}-hi)`,
        loFill: `var(--t-${activeTier}-lo)`,
        ditherFill: `var(--t-${activeTier}-tex)`,
        ditherStyle: TIER_EXTRA_DITHER[activeTier] ?? '',
      })}
      <g transform="translate(36, 20)" shape-rendering="crispEdges">${sprite}</g>
      <text x="70" y="118" text-anchor="middle" class="pixel-title" style="fill: var(--t-${activeTier}-text)">${safeTitle}</text>`;
  }

  return `
    ${renderPixelCardFrame({
      bgFill: 'var(--badge-bg)',
      surfaceFill: 'var(--badge-surface)',
      borderFill: 'var(--badge-border)',
      hiFill: 'var(--tier-silver)',
      loFill: 'var(--tier-bronze)',
      ditherFill: 'var(--tier-obsidian)',
    })}
    <g transform="translate(36, 20)" shape-rendering="crispEdges">${sprite}</g>
    <text x="70" y="118" text-anchor="middle" class="pixel-title">${safeTitle}</text>`;
}

export const retroPixelTheme: BadgeTheme = {
  name: 'retro-pixel',
  palettes: {
    dark: {
      bg: '#2c324f',
      surface: '#21263e',
      border: '#0e0c18',
      text: '#f8fafc',
      muted: '#94a3b8',
      accent: '#fee761',
      bronze: '#141224',
      silver: '#4b557a',
      gold: '#fee761',
      obsidian: '#a855f7',
      lockedBg: '#1b1f33',
      lockedText: '#667594',
      lockedBorder: '#2c324f',
    },
    light: {
      bg: '#ebe2cc',
      surface: '#f9f5ea',
      border: '#181425',
      text: '#181425',
      muted: '#5a6988',
      accent: '#0095e9',
      bronze: '#bfb296',
      silver: '#fffdf7',
      gold: '#b45309',
      obsidian: '#6d28d9',
      lockedBg: '#e2d8c0',
      lockedText: '#6d6558',
      lockedBorder: '#b5aa94',
    },
  },
  extraStyles: `
    .pixel-title { fill: var(--badge-text); font-family: "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace; font-size: 9.5px; font-weight: 700; letter-spacing: 0.04em; }
  `,
  renderCard: renderRetroPixelCard,
};
