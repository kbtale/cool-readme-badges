import { blueprintIcons } from '../../icons/blueprintIcons.js';
import type { BadgeRenderContext, BadgeTheme } from '../types.js';
import {
  isMetallicTier,
  renderTierMaterialDefs,
  renderTierTextureOverlay,
} from '../tierMaterials.js';
import { escapeSvgText, getProgressRatio, truncateText } from '../utils.js';

function renderBlueprintCard(ctx: BadgeRenderContext): string {
  const artwork = blueprintIcons[ctx.id] ?? blueprintIcons.starMagnet!;
  const safeTitle = escapeSvgText(truncateText(ctx.title.toUpperCase(), 16));
  const p = `${ctx.scopeId}-${ctx.id}`;
  const activeTier =
    ctx.showTiers && ctx.unlocked && isMetallicTier(ctx.tier) && !ctx.hasCustomBg ? ctx.tier : null;

  const lineAccent = activeTier ? `var(--t-${activeTier}-border)` : 'var(--badge-border)';
  const textColor = activeTier ? `var(--t-${activeTier}-text)` : 'var(--badge-text)';
  const paperFill = activeTier ? `url(#${p}-tbg)` : `url(#${p}-paper)`;

  const defs = `
    <defs>
      <radialGradient id="${p}-paper" cx="50%" cy="42%" r="72%">
        <stop offset="0%" style="stop-color: var(--badge-surface)" />
        <stop offset="100%" style="stop-color: var(--badge-bg)" />
      </radialGradient>
      <pattern id="${p}-grid" width="10" height="10" patternUnits="userSpaceOnUse">
        <path d="M 10 0 L 0 0 0 10" fill="none" style="stroke: ${lineAccent}" stroke-width="0.45" opacity="0.22" />
      </pattern>
      <pattern id="${p}-grid-major" width="30" height="30" patternUnits="userSpaceOnUse">
        <path d="M 30 0 L 0 0 0 30" fill="none" style="stroke: ${lineAccent}" stroke-width="0.7" opacity="0.34" />
      </pattern>
      <pattern id="${p}-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="5" height="5" style="fill: ${lineAccent}" fill-opacity="0.14" />
        <line x1="0" y1="0" x2="0" y2="5" style="stroke: ${lineAccent}" stroke-width="0.85" opacity="0.55" />
      </pattern>
      <clipPath id="${p}-clip">
        <rect x="1" y="1" width="138" height="138" rx="4" />
      </clipPath>
      ${activeTier ? renderTierMaterialDefs(p, activeTier) : ''}
    </defs>`;

  if (!ctx.unlocked) {
    const ratio = getProgressRatio(ctx.progress);
    const barWidth = Math.max(8, Math.round(ratio * 84));

    return `
      ${defs}
      <rect x="1" y="1" width="138" height="138" rx="4" fill="var(--badge-locked-bg)" stroke="var(--badge-locked-border)" stroke-width="1.25" stroke-dasharray="4 3" />
      <rect x="5" y="5" width="130" height="130" rx="2" fill="url(#${p}-grid)" opacity="0.45" />
      <g transform="translate(26, 13) scale(1.1)" opacity="0.32">${artwork.markup(p)}</g>
      <rect x="28" y="101" width="84" height="3.5" fill="var(--badge-locked-border)" />
      <rect x="28" y="101" width="${barWidth}" height="3.5" fill="var(--badge-locked-text)" />
      <text x="70" y="123" text-anchor="middle" class="bp-title" fill="var(--badge-locked-text)">${safeTitle}</text>`;
  }

  const iconStyle = activeTier
    ? ` style="--badge-text: var(--t-${activeTier}-text); --badge-accent: var(--t-${activeTier}-border); --badge-bg: var(--t-${activeTier}-mid);"`
    : '';

  return `
    ${defs}
    <rect x="1" y="1" width="138" height="138" rx="4" fill="${paperFill}" style="stroke: ${lineAccent}" stroke-width="1.4" />
    ${activeTier ? renderTierTextureOverlay(p, activeTier, `${p}-clip`) : ''}
    <rect x="5" y="5" width="130" height="130" rx="2" fill="url(#${p}-grid)" />
    <rect x="5" y="5" width="130" height="130" rx="2" fill="url(#${p}-grid-major)" />
    <rect x="5.5" y="5.5" width="129" height="129" rx="1.5" fill="none" style="stroke: ${lineAccent}" stroke-width="0.85" opacity="0.85" />
    <path d="M5.5 13V5.5H13M134.5 13V5.5H127M5.5 127v7.5H13M134.5 127v7.5H127" fill="none" style="stroke: ${textColor}" stroke-width="1.4" />
    <path d="M35 5.5v3M70 5.5v4M105 5.5v3M5.5 35h3M5.5 70h4M134.5 35h-3M134.5 70h-4" style="stroke: ${lineAccent}" stroke-width="0.8" opacity="0.75" />
    <g transform="translate(24, 11) scale(1.15)"${iconStyle}>${artwork.markup(p)}</g>
    <line x1="5.5" y1="106" x2="134.5" y2="106" style="stroke: ${lineAccent}" stroke-width="0.9" opacity="0.85" />
    <line x1="5.5" y1="108.5" x2="134.5" y2="108.5" style="stroke: ${lineAccent}" stroke-width="0.45" opacity="0.45" />
    <text x="70" y="124" text-anchor="middle" class="bp-title" style="fill: ${textColor}">${safeTitle}</text>`;
}

export const blueprintTheme: BadgeTheme = {
  name: 'blueprint',
  palettes: {
    dark: {
      bg: '#091f3d',
      surface: '#143c6e',
      border: '#38bdf8',
      text: '#f0f9ff',
      muted: '#7dd3fc',
      accent: '#38bdf8',
      bronze: '#d98c4a',
      silver: '#cbd5e1',
      gold: '#facc15',
      obsidian: '#a855f7',
      lockedBg: '#07172e',
      lockedText: '#6482a8',
      lockedBorder: '#1e3a5f',
    },
    light: {
      bg: '#e6f0fc',
      surface: '#f8fbff',
      border: '#2563eb',
      text: '#0f2d6b',
      muted: '#2563eb',
      accent: '#1d4ed8',
      bronze: '#9a5216',
      silver: '#475569',
      gold: '#a16207',
      obsidian: '#6d28d9',
      lockedBg: '#edf2fa',
      lockedText: '#64748b',
      lockedBorder: '#93c5fd',
    },
  },
  extraStyles: `
    .bp-title { fill: var(--badge-text); font-family: "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace; font-size: 9.8px; font-weight: 700; letter-spacing: 0.05em; }
  `,
  renderCard: renderBlueprintCard,
};
