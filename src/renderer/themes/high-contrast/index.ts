import { highContrastIcons } from '../../icons/highContrastIcons.js';
import type { BadgeRenderContext, BadgeTheme } from '../types.js';
import {
  isMetallicTier,
  renderTierMaterialDefs,
  renderTierTextureOverlay,
} from '../tierMaterials.js';
import { escapeSvgText, getProgressRatio, truncateText } from '../utils.js';

function renderHighContrastCard(ctx: BadgeRenderContext): string {
  const iconMarkup = highContrastIcons[ctx.id] ?? highContrastIcons.starMagnet!;
  const safeTitle = escapeSvgText(truncateText(ctx.title, 16));
  const p = `${ctx.scopeId}-${ctx.id}`;

  if (!ctx.unlocked) {
    const ratio = getProgressRatio(ctx.progress);
    const barWidth = Math.max(8, Math.round(ratio * 84));

    return `
      <rect x="1.25" y="1.25" width="137.5" height="137.5" rx="10" fill="var(--badge-locked-bg)" stroke="var(--badge-locked-border)" stroke-width="2.5" stroke-dasharray="6 4" />
      <g transform="translate(26, 11) scale(1.1)" opacity="0.4">${iconMarkup}</g>
      <rect x="28" y="99" width="84" height="6" rx="2" fill="var(--badge-locked-bg)" stroke="var(--badge-locked-border)" stroke-width="2" />
      <rect x="28" y="99" width="${barWidth}" height="6" rx="2" fill="var(--badge-locked-text)" />
      <text x="70" y="124" text-anchor="middle" class="hc-title" fill="var(--badge-locked-text)">${safeTitle}</text>`;
  }

  const activeTier =
    ctx.showTiers && isMetallicTier(ctx.tier) && !ctx.hasCustomBg ? ctx.tier : null;
  if (!activeTier) {
    return `
      <rect x="1.25" y="1.25" width="137.5" height="137.5" rx="10" fill="var(--badge-bg)" stroke="var(--badge-border)" stroke-width="2.5" />
      <g transform="translate(25, 11) scale(1.12)">${iconMarkup}</g>
      <line x1="1.25" y1="103" x2="138.75" y2="103" stroke="var(--badge-border)" stroke-width="2.5" />
      <text x="70" y="124" text-anchor="middle" class="hc-title">${safeTitle}</text>`;
  }

  return `
    <defs>
      <clipPath id="${p}-clip">
        <rect x="1.25" y="1.25" width="137.5" height="137.5" rx="10" />
      </clipPath>
      ${renderTierMaterialDefs(p, activeTier)}
    </defs>
    <rect x="1.25" y="1.25" width="137.5" height="137.5" rx="10" fill="url(#${p}-tbg)" style="stroke: var(--t-${activeTier}-text)" stroke-width="2.5" />
    ${renderTierTextureOverlay(p, activeTier, `${p}-clip`)}
    <g transform="translate(25, 11) scale(1.12)" style="--badge-text: var(--t-${activeTier}-text); --badge-bg: var(--t-${activeTier}-mid); --badge-accent: var(--t-${activeTier}-border);">${iconMarkup}</g>
    <line x1="1.25" y1="103" x2="138.75" y2="103" style="stroke: var(--t-${activeTier}-text)" stroke-width="2.5" />
    <text x="70" y="124" text-anchor="middle" class="hc-title" style="fill: var(--t-${activeTier}-text)">${safeTitle}</text>`;
}

export const highContrastTheme: BadgeTheme = {
  name: 'high-contrast',
  palettes: {
    dark: {
      bg: '#000000',
      surface: '#0a0a0a',
      border: '#ffffff',
      text: '#ffffff',
      muted: '#e5e7eb',
      accent: '#79c0ff',
      bronze: '#ffb86c',
      silver: '#ffffff',
      gold: '#ffe066',
      obsidian: '#d8b4fe',
      lockedBg: '#000000',
      lockedText: '#d1d5db',
      lockedBorder: '#9ca3af',
    },
    light: {
      bg: '#ffffff',
      surface: '#ffffff',
      border: '#000000',
      text: '#000000',
      muted: '#1f2937',
      accent: '#0550ae',
      bronze: '#7c2d12',
      silver: '#1f2937',
      gold: '#713f12',
      obsidian: '#5b21b6',
      lockedBg: '#ffffff',
      lockedText: '#374151',
      lockedBorder: '#374151',
    },
  },
  extraStyles: `
    .hc-title { fill: var(--badge-text); font-family: var(--font-family); font-size: 12.5px; font-weight: 800; }
  `,
  renderCard: renderHighContrastCard,
};
