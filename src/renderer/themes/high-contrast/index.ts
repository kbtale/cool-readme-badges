import { vectorIcons } from '../../icons/vectorIcons.js';
import type { BadgeRenderContext, BadgeTheme } from '../types.js';
import {
  escapeSvgText,
  formatTierLabel,
  getProgressRatio,
  getTierColorVar,
  truncateText,
} from '../utils.js';

function renderHighContrastCard(ctx: BadgeRenderContext): string {
  const iconMarkup = vectorIcons[ctx.id] ?? vectorIcons.starMagnet!;
  const safeTitle = escapeSvgText(truncateText(ctx.title, 17));
  const safeStat = escapeSvgText(truncateText(ctx.statLabel, 20));
  const tierColor = getTierColorVar(ctx.tier);
  const tierText = formatTierLabel(ctx.tier);

  if (!ctx.unlocked) {
    const ratio = getProgressRatio(ctx.progress);
    const barFillWidth = Math.max(4, Math.round(ratio * 110));
    const progressText = escapeSvgText(`${ctx.progress.current}/${ctx.progress.target}`);

    return `
      <rect x="1" y="1" width="198" height="98" rx="6" fill="var(--badge-locked-bg)" stroke="var(--badge-locked-border)" stroke-width="2" stroke-dasharray="6 4" />
      <rect x="14" y="26" width="44" height="44" rx="6" fill="var(--badge-locked-bg)" stroke="var(--badge-locked-border)" stroke-width="2" />
      <g transform="translate(24, 36)" style="color: var(--badge-locked-text);">${iconMarkup}</g>
      <text x="68" y="34" class="hc-title" fill="var(--badge-locked-text)">${safeTitle}</text>
      <text x="68" y="52" class="hc-stat" fill="var(--badge-locked-text)">${safeStat}</text>
      <rect x="68" y="64" width="110" height="6" rx="2" fill="var(--badge-locked-bg)" stroke="var(--badge-locked-border)" stroke-width="1.5" />
      <rect x="68" y="64" width="${barFillWidth}" height="6" rx="2" fill="var(--badge-locked-text)" />
      <text x="68" y="85" class="hc-tier" fill="var(--badge-locked-text)">LOCKED ${progressText}</text>`;
  }

  return `
    <rect x="1" y="1" width="198" height="98" rx="6" fill="var(--badge-bg)" stroke="var(--badge-border)" stroke-width="2" />
    <rect x="14" y="26" width="44" height="44" rx="6" fill="var(--badge-surface)" stroke="${tierColor}" stroke-width="2" />
    <g transform="translate(24, 36)" style="color: ${tierColor};">${iconMarkup}</g>
    <text x="68" y="34" class="hc-title">${safeTitle}</text>
    <text x="68" y="52" class="hc-stat">${safeStat}</text>
    <rect x="68" y="64" width="92" height="20" rx="4" fill="var(--badge-surface)" stroke="${tierColor}" stroke-width="1.75" />
    <text x="114" y="78" text-anchor="middle" class="hc-tier" fill="${tierColor}">${tierText} TIER</text>`;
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
    .hc-title { fill: var(--badge-text); font-family: var(--font-family); font-size: 13.5px; font-weight: 800; }
    .hc-stat { fill: var(--badge-muted); font-family: var(--font-family); font-size: 11px; font-weight: 600; }
    .hc-tier { font-family: var(--font-family); font-size: 9.5px; font-weight: 800; letter-spacing: 0.05em; }
  `,
  renderCard: renderHighContrastCard,
};
