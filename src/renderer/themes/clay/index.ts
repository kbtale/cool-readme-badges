import { claySculptures } from '../../icons/clayIcons.js';
import type { BadgeRenderContext, BadgeTheme } from '../types.js';
import {
  isMetallicTier,
  renderTierMaterialDefs,
  renderTierTextureOverlay,
} from '../tierMaterials.js';
import { escapeSvgText, getProgressRatio, truncateText } from '../utils.js';

function renderClayCard(ctx: BadgeRenderContext): string {
  const sculpture = claySculptures[ctx.id] ?? claySculptures.starMagnet!;
  const safeTitle = escapeSvgText(truncateText(ctx.title, 16));
  const p = `${ctx.scopeId}-${ctx.id}`;

  if (!ctx.unlocked) {
    const ratio = getProgressRatio(ctx.progress);
    const barWidth = Math.max(8, Math.round(ratio * 80));

    return `
      <defs>
        ${sculpture.defs(p)}
      </defs>
      <rect x="3" y="6" width="134" height="132" rx="30" fill="#090d16" opacity="0.18" />
      <rect x="2" y="2" width="136" height="134" rx="30" fill="var(--badge-locked-bg)" stroke="var(--badge-locked-border)" stroke-width="1.5" />
      <g transform="translate(30, 12)" opacity="0.28">${sculpture.markup(p)}</g>
      <rect x="30" y="99" width="80" height="5" rx="2.5" fill="var(--badge-locked-border)" />
      <rect x="30" y="99" width="${barWidth}" height="5" rx="2.5" fill="var(--badge-locked-text)" />
      <text x="70" y="121" text-anchor="middle" class="clay-title" fill="var(--badge-locked-text)">${safeTitle}</text>`;
  }

  const activeTier =
    ctx.showTiers && isMetallicTier(ctx.tier) && !ctx.hasCustomBg ? ctx.tier : null;
  const tileFill = activeTier ? `url(#${p}-trbg)` : `url(#${p}-tile)`;
  const titleFillAttr = activeTier ? ` style="fill: var(--t-${activeTier}-text)"` : '';
  const tierDefs = activeTier ? renderTierMaterialDefs(p, activeTier) : '';
  const tierTexture = activeTier ? renderTierTextureOverlay(p, activeTier, `${p}-clip`) : '';
  const tierRim = activeTier
    ? `<rect x="2.5" y="2.5" width="135" height="133" rx="33.5" fill="none" style="stroke: var(--t-${activeTier}-border)" stroke-width="1.6" opacity="0.72" />`
    : '';
  const glowOpacity = activeTier ? '0.18' : '0.28';

  return `
    <defs>
      <radialGradient id="${p}-tile" cx="30%" cy="22%" r="85%">
        <stop offset="0%" style="stop-color: var(--badge-surface)" />
        <stop offset="58%" style="stop-color: var(--badge-bg)" />
        <stop offset="100%" style="stop-color: var(--badge-locked-bg)" />
      </radialGradient>
      <radialGradient id="${p}-glow" cx="34%" cy="28%" r="74%">
        <stop offset="0%" stop-color="${sculpture.topColor}" stop-opacity="${glowOpacity}" />
        <stop offset="65%" stop-color="${sculpture.midColor}" stop-opacity="0.06" />
        <stop offset="100%" stop-color="${sculpture.deepColor}" stop-opacity="0" />
      </radialGradient>
      <linearGradient id="${p}-sheen" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.34" />
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
      </linearGradient>
      <clipPath id="${p}-clip">
        <rect x="2" y="2" width="136" height="134" rx="34" />
      </clipPath>
      ${tierDefs}
      ${sculpture.defs(p)}
    </defs>
    <rect x="5" y="9" width="130" height="128" rx="34" fill="#090d16" opacity="0.14" />
    <rect x="4" y="6" width="132" height="130" rx="34" fill="#090d16" opacity="0.16" />
    <rect x="2" y="2" width="136" height="134" rx="34" fill="${tileFill}" />
    ${tierTexture}
    <rect x="2" y="2" width="136" height="134" rx="34" fill="url(#${p}-glow)" />
    <g clip-path="url(#${p}-clip)">
      <ellipse cx="52" cy="18" rx="44" ry="14" fill="url(#${p}-sheen)" />
      <rect x="0" y="0" width="140" height="138" rx="36" fill="none" stroke="#ffffff" stroke-width="14" opacity="0.09" transform="translate(5, 5)" />
      <rect x="0" y="0" width="140" height="138" rx="36" fill="none" stroke="#ffffff" stroke-width="6" opacity="0.18" transform="translate(3, 3)" />
      <rect x="0" y="0" width="140" height="138" rx="36" fill="none" stroke="#ffffff" stroke-width="2.5" opacity="0.34" transform="translate(2, 2)" />
      <rect x="0" y="0" width="140" height="138" rx="36" fill="none" stroke="#090d16" stroke-width="16" opacity="0.07" transform="translate(-5, -6)" />
      <rect x="0" y="0" width="140" height="138" rx="36" fill="none" stroke="#090d16" stroke-width="8" opacity="0.12" transform="translate(-3, -4)" />
      <rect x="0" y="0" width="140" height="138" rx="36" fill="none" stroke="#090d16" stroke-width="3" opacity="0.18" transform="translate(-1, -2)" />
    </g>
    ${tierRim}
    <g transform="translate(25, 8) scale(1.12)">${sculpture.markup(p)}</g>
    <text x="70" y="120" text-anchor="middle" class="clay-title"${titleFillAttr}>${safeTitle}</text>`;
}

export const clayTheme: BadgeTheme = {
  name: 'clay',
  palettes: {
    dark: {
      bg: '#252d3e',
      surface: '#364159',
      border: '#3e4a61',
      text: '#f8fafc',
      muted: '#94a3b8',
      accent: '#38bdf8',
      bronze: '#d98c4a',
      silver: '#cbd5e1',
      gold: '#facc15',
      obsidian: '#a855f7',
      lockedBg: '#161b26',
      lockedText: '#64748b',
      lockedBorder: '#2f374a',
    },
    light: {
      bg: '#f2ede4',
      surface: '#ffffff',
      border: '#e5dfd2',
      text: '#1e293b',
      muted: '#64748b',
      accent: '#0284c7',
      bronze: '#9a5216',
      silver: '#475569',
      gold: '#a16207',
      obsidian: '#6d28d9',
      lockedBg: '#ddd6c7',
      lockedText: '#64748b',
      lockedBorder: '#cfc7b7',
    },
  },
  extraStyles: `
    .clay-title { fill: var(--badge-text); font-family: var(--font-family); font-size: 12.5px; font-weight: 700; letter-spacing: -0.01em; }
  `,
  renderCard: renderClayCard,
};
