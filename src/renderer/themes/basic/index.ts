import { basicIcons } from '../../icons/basicIcons.js';
import type { BadgeRenderContext, BadgeTheme } from '../types.js';
import {
  isMetallicTier,
  renderTierMaterialDefs,
  renderTierTextureOverlay,
} from '../tierMaterials.js';
import { escapeSvgText, getProgressRatio, truncateText } from '../utils.js';

function renderBasicCard(ctx: BadgeRenderContext): string {
  const artwork = basicIcons[ctx.id] ?? basicIcons.starMagnet!;
  const safeTitle = escapeSvgText(truncateText(ctx.title, 16));
  const p = `${ctx.scopeId}-${ctx.id}`;

  if (!ctx.unlocked) {
    const ratio = getProgressRatio(ctx.progress);
    const barWidth = Math.max(8, Math.round(ratio * 84));

    return `
      <defs>
        ${artwork.defs(p)}
      </defs>
      <rect x="0.5" y="0.5" width="139" height="139" rx="18" fill="var(--badge-locked-bg)" stroke="var(--badge-locked-border)" stroke-width="1" stroke-dasharray="4 3" />
      <rect x="31" y="18" width="78" height="76" rx="20" fill="var(--badge-surface)" stroke="var(--badge-locked-border)" stroke-width="1" />
      <g transform="translate(30, 16)" opacity="0.28">${artwork.markup(p)}</g>
      <rect x="28" y="101" width="84" height="3.5" rx="1.75" fill="var(--badge-locked-border)" />
      <rect x="28" y="101" width="${barWidth}" height="3.5" rx="1.75" fill="var(--badge-locked-text)" />
      <text x="70" y="123" text-anchor="middle" class="badge-title" fill="var(--badge-locked-text)">${safeTitle}</text>`;
  }

  const activeTier =
    ctx.showTiers && isMetallicTier(ctx.tier) && !ctx.hasCustomBg ? ctx.tier : null;
  const cardFill = activeTier ? `url(#${p}-tbg)` : `url(#${p}-card)`;
  const borderStyle = activeTier ? `style="stroke: var(--t-${activeTier}-border)"` : 'stroke="var(--badge-border)"';
  const wellFill = activeTier ? `style="fill: var(--t-${activeTier}-hi); stroke: var(--t-${activeTier}-border)" fill-opacity="0.55" stroke-opacity="0.35"` : 'fill="var(--badge-bg)" stroke="var(--badge-border)"';
  const titleStyle = activeTier ? ` style="fill: var(--t-${activeTier}-text)"` : '';

  return `
    <defs>
      <linearGradient id="${p}-card" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" style="stop-color: var(--badge-surface)" />
        <stop offset="100%" style="stop-color: var(--badge-bg)" />
      </linearGradient>
      <clipPath id="${p}-clip">
        <rect x="0.5" y="0.5" width="139" height="139" rx="18" />
      </clipPath>
      ${activeTier ? renderTierMaterialDefs(p, activeTier) : ''}
      ${artwork.defs(p)}
    </defs>
    <rect x="0.5" y="0.5" width="139" height="139" rx="18" fill="${cardFill}" ${borderStyle} stroke-width="1.25" />
    ${activeTier ? renderTierTextureOverlay(p, activeTier, `${p}-clip`) : ''}
    <rect x="29" y="16" width="82" height="80" rx="22" ${wellFill} stroke-width="1" />
    <g transform="translate(26, 13) scale(1.1)">${artwork.markup(p)}</g>
    <text x="70" y="121" text-anchor="middle" class="badge-title"${titleStyle}>${safeTitle}</text>`;
}

export const basicTheme: BadgeTheme = {
  name: 'basic',
  palettes: {
    dark: {
      bg: '#0d1117',
      surface: '#161b22',
      border: '#30363d',
      text: '#f0f6fc',
      muted: '#8b949e',
      accent: '#58a6ff',
      bronze: '#d98c4a',
      silver: '#b0bac5',
      gold: '#e3b341',
      obsidian: '#a855f7',
      lockedBg: '#0d1117',
      lockedText: '#6e7681',
      lockedBorder: '#21262d',
    },
    light: {
      bg: '#ffffff',
      surface: '#f6f8fa',
      border: '#d0d7de',
      text: '#1f2328',
      muted: '#57606a',
      accent: '#0969da',
      bronze: '#9a5216',
      silver: '#4b5563',
      gold: '#9a6700',
      obsidian: '#6d28d9',
      lockedBg: '#f6f8fa',
      lockedText: '#6e7781',
      lockedBorder: '#d8dee4',
    },
  },
  extraStyles: `
    .badge-title { fill: var(--badge-text); font-family: var(--font-family); font-size: 12.5px; font-weight: 600; letter-spacing: -0.01em; }
  `,
  renderCard: renderBasicCard,
};
