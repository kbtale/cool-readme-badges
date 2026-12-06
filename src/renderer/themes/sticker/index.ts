import { stickerIcons } from '../../icons/stickerIcons.js';
import type { BadgeRenderContext, BadgeTheme } from '../types.js';
import {
  isMetallicTier,
  renderTierMaterialDefs,
  renderTierTextureOverlay,
} from '../tierMaterials.js';
import { escapeSvgText, getProgressRatio, truncateText } from '../utils.js';

function renderStickerCard(ctx: BadgeRenderContext): string {
  const artwork = stickerIcons[ctx.id] ?? stickerIcons.starMagnet!;
  const safeTitle = escapeSvgText(truncateText(ctx.title, 16));
  const p = `${ctx.scopeId}-${ctx.id}`;

  if (!ctx.unlocked) {
    const ratio = getProgressRatio(ctx.progress);
    const barWidth = Math.max(8, Math.round(ratio * 80));

    return `
      <defs>
        ${artwork.defs(p)}
      </defs>
      <rect x="4" y="6" width="132" height="130" rx="26" fill="#090d16" opacity="0.14" />
      <rect x="2" y="2" width="136" height="134" rx="26" fill="var(--badge-locked-bg)" stroke="var(--badge-locked-border)" stroke-width="1.5" />
      <g transform="translate(23, 10) scale(1.16)" opacity="0.24">${artwork.markup(p)}</g>
      <rect x="30" y="99" width="80" height="5" rx="2.5" fill="var(--badge-locked-border)" />
      <rect x="30" y="99" width="${barWidth}" height="5" rx="2.5" fill="var(--badge-locked-text)" />
      <text x="70" y="121" text-anchor="middle" class="sticker-title" fill="var(--badge-locked-text)">${safeTitle}</text>`;
  }

  const activeTier =
    ctx.showTiers && isMetallicTier(ctx.tier) && !ctx.hasCustomBg ? ctx.tier : null;
  const matFill = activeTier ? `url(#${p}-tbg)` : `url(#${p}-mat)`;
  const borderStyle = activeTier ? `style="stroke: var(--t-${activeTier}-border)"` : 'stroke="var(--badge-border)"';
  const titleStyle = activeTier ? ` style="fill: var(--t-${activeTier}-text)"` : '';

  return `
    <defs>
      <linearGradient id="${p}-mat" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color: var(--badge-surface)" />
        <stop offset="100%" style="stop-color: var(--badge-bg)" />
      </linearGradient>
      <clipPath id="${p}-clip">
        <rect x="2" y="2" width="136" height="134" rx="26" />
      </clipPath>
      ${activeTier ? renderTierMaterialDefs(p, activeTier) : ''}
      ${artwork.defs(p)}
    </defs>
    <rect x="5" y="7" width="132" height="130" rx="26" fill="#090d16" opacity="0.22" />
    <rect x="2" y="2" width="136" height="134" rx="26" fill="${matFill}" ${borderStyle} stroke-width="1.6" />
    ${activeTier ? renderTierTextureOverlay(p, activeTier, `${p}-clip`) : ''}
    <g transform="translate(23, 12) scale(1.18)">${artwork.markup(p)}</g>
    <text x="70" y="122" text-anchor="middle" class="sticker-title"${titleStyle}>${safeTitle}</text>`;
}

export const stickerTheme: BadgeTheme = {
  name: 'sticker',
  palettes: {
    dark: {
      bg: '#16181f',
      surface: '#222632',
      border: '#313747',
      text: '#f8fafc',
      muted: '#94a3b8',
      accent: '#38bdf8',
      bronze: '#d98c4a',
      silver: '#cbd5e1',
      gold: '#facc15',
      obsidian: '#a855f7',
      lockedBg: '#15171e',
      lockedText: '#64748b',
      lockedBorder: '#2c3140',
    },
    light: {
      bg: '#e6ebf2',
      surface: '#f1f5f9',
      border: '#cbd5e1',
      text: '#0f172a',
      muted: '#475569',
      accent: '#0284c7',
      bronze: '#9a5216',
      silver: '#475569',
      gold: '#a16207',
      obsidian: '#6d28d9',
      lockedBg: '#e2e8f0',
      lockedText: '#64748b',
      lockedBorder: '#cbd5e1',
    },
  },
  extraStyles: `
    .sticker-title { fill: var(--badge-text); font-family: var(--font-family); font-size: 12.5px; font-weight: 700; letter-spacing: -0.01em; }
  `,
  renderCard: renderStickerCard,
};
