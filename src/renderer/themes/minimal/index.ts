import { minimalIcons } from '../../icons/minimalIcons.js';
import type { BadgeRenderContext, BadgeTheme } from '../types.js';
import {
  isMetallicTier,
  renderTierMaterialDefs,
  renderTierTextureOverlay,
} from '../tierMaterials.js';
import { escapeSvgText, getProgressRatio, truncateText } from '../utils.js';

function renderMinimalCard(ctx: BadgeRenderContext): string {
  const artwork = minimalIcons[ctx.id] ?? minimalIcons.starMagnet!;
  const safeTitle = escapeSvgText(truncateText(ctx.title, 16));
  const p = `${ctx.scopeId}-${ctx.id}`;

  if (!ctx.unlocked) {
    const ratio = getProgressRatio(ctx.progress);
    const barWidth = Math.max(6, Math.round(ratio * 84));

    return `
      <rect x="0.5" y="0.5" width="139" height="139" rx="6" fill="var(--badge-locked-bg)" stroke="var(--badge-locked-border)" stroke-width="1" />
      <g transform="translate(26, 12) scale(1.1)" opacity="0.24">${artwork.markup}</g>
      <rect x="28" y="100" width="84" height="2" fill="var(--badge-locked-border)" />
      <rect x="28" y="100" width="${barWidth}" height="2" fill="var(--badge-locked-text)" />
      <text x="70" y="122" text-anchor="middle" class="minimal-title" fill="var(--badge-locked-text)">${safeTitle}</text>`;
  }

  const activeTier =
    ctx.showTiers && isMetallicTier(ctx.tier) && !ctx.hasCustomBg ? ctx.tier : null;
  if (!activeTier) {
    return `
      <rect x="0.5" y="0.5" width="139" height="139" rx="6" fill="var(--badge-bg)" stroke="var(--badge-border)" stroke-width="1" />
      <g transform="translate(26, 12) scale(1.1)">${artwork.markup}</g>
      <line x1="18" y1="101" x2="122" y2="101" stroke="var(--badge-border)" stroke-width="1" />
      <text x="70" y="121" text-anchor="middle" class="minimal-title">${safeTitle}</text>`;
  }

  return `
    <defs>
      <clipPath id="${p}-clip">
        <rect x="0.5" y="0.5" width="139" height="139" rx="6" />
      </clipPath>
      ${renderTierMaterialDefs(p, activeTier)}
    </defs>
    <rect x="0.5" y="0.5" width="139" height="139" rx="6" fill="url(#${p}-tbg)" style="stroke: var(--t-${activeTier}-border)" stroke-width="1.2" />
    ${renderTierTextureOverlay(p, activeTier, `${p}-clip`)}
    <g clip-path="url(#${p}-clip)">
      <rect x="0" y="0" width="140" height="3.5" style="fill: var(--t-${activeTier}-border)" opacity="0.88" />
    </g>
    <g transform="translate(26, 13) scale(1.08)" style="--badge-text: var(--t-${activeTier}-text); --badge-bg: var(--t-${activeTier}-mid);">${artwork.markup}</g>
    <line x1="18" y1="101" x2="122" y2="101" style="stroke: var(--t-${activeTier}-border)" stroke-width="1" opacity="0.5" />
    <text x="70" y="121" text-anchor="middle" class="minimal-title" style="fill: var(--t-${activeTier}-text)">${safeTitle}</text>`;
}

export const minimalTheme: BadgeTheme = {
  name: 'minimal',
  palettes: {
    dark: {
      bg: '#111315',
      surface: '#181b1f',
      border: '#2c3138',
      text: '#f3f4f6',
      muted: '#9ca3af',
      accent: '#e5e7eb',
      bronze: '#d48a4c',
      silver: '#cbd5e1',
      gold: '#eab308',
      obsidian: '#a855f7',
      lockedBg: '#111315',
      lockedText: '#6b7280',
      lockedBorder: '#272b30',
    },
    light: {
      bg: '#ffffff',
      surface: '#fafafa',
      border: '#e5e7eb',
      text: '#111827',
      muted: '#4b5563',
      accent: '#111827',
      bronze: '#92400e',
      silver: '#475569',
      gold: '#a16207',
      obsidian: '#6d28d9',
      lockedBg: '#f9fafb',
      lockedText: '#6b7280',
      lockedBorder: '#e5e7eb',
    },
  },
  extraStyles: `
    .minimal-title { fill: var(--badge-text); font-family: var(--font-family); font-size: 12px; font-weight: 600; letter-spacing: -0.015em; }
  `,
  renderCard: renderMinimalCard,
};
