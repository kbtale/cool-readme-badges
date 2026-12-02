import { vectorIcons } from '../../icons/vectorIcons.js';
import type { BadgeRenderContext, BadgeTheme } from '../types.js';
import { escapeSvgText, getProgressRatio, truncateText } from '../utils.js';

function renderHighContrastCard(ctx: BadgeRenderContext): string {
  const iconMarkup = vectorIcons[ctx.id] ?? vectorIcons.starMagnet!;
  const safeTitle = escapeSvgText(truncateText(ctx.title, 16));

  if (!ctx.unlocked) {
    const ratio = getProgressRatio(ctx.progress);
    const barWidth = Math.max(6, Math.round(ratio * 84));

    return `
      <rect x="1" y="1" width="138" height="138" rx="8" fill="var(--badge-locked-bg)" stroke="var(--badge-locked-border)" stroke-width="2" stroke-dasharray="6 4" />
      <g transform="translate(46, 28) scale(2)" style="color: var(--badge-locked-text);">${iconMarkup}</g>
      <rect x="28" y="96" width="84" height="6" rx="2" fill="var(--badge-locked-bg)" stroke="var(--badge-locked-border)" stroke-width="1.5" />
      <rect x="28" y="96" width="${barWidth}" height="6" rx="2" fill="var(--badge-locked-text)" />
      <text x="70" y="122" text-anchor="middle" class="hc-title" fill="var(--badge-locked-text)">${safeTitle}</text>`;
  }

  return `
    <rect x="1" y="1" width="138" height="138" rx="8" fill="var(--badge-bg)" stroke="var(--badge-border)" stroke-width="2" />
    <rect x="34" y="20" width="72" height="72" rx="10" fill="var(--badge-surface)" stroke="var(--badge-border)" stroke-width="2" />
    <g transform="translate(46, 32) scale(2)" style="color: var(--badge-accent);">${iconMarkup}</g>
    <text x="70" y="120" text-anchor="middle" class="hc-title">${safeTitle}</text>`;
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
      obsidian: '#5eead4',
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
      obsidian: '#115e59',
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
