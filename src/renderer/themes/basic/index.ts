import { vectorIcons } from '../../icons/vectorIcons.js';
import type { BadgeRenderContext, BadgeTheme } from '../types.js';
import {
  escapeSvgText,
  formatTierLabel,
  getProgressRatio,
  getTierColorVar,
  truncateText,
} from '../utils.js';

function renderBasicCard(ctx: BadgeRenderContext): string {
  const iconMarkup = vectorIcons[ctx.id] ?? vectorIcons.starMagnet!;
  const safeTitle = escapeSvgText(truncateText(ctx.title, 17));
  const safeStat = escapeSvgText(truncateText(ctx.statLabel, 21));
  const tierColor = getTierColorVar(ctx.tier);
  const tierText = formatTierLabel(ctx.tier);

  if (!ctx.unlocked) {
    const ratio = getProgressRatio(ctx.progress);
    const barFillWidth = Math.max(4, Math.round(ratio * 84));
    const progressText = escapeSvgText(`${ctx.progress.current}/${ctx.progress.target}`);

    return `
      <rect x="0.5" y="0.5" width="199" height="99" rx="10" fill="var(--badge-locked-bg)" stroke="var(--badge-locked-border)" stroke-width="1" stroke-dasharray="4 3" />
      <rect x="14" y="28" width="44" height="44" rx="10" fill="var(--badge-surface)" stroke="var(--badge-locked-border)" stroke-width="1" />
      <g transform="translate(24, 38)" style="color: var(--badge-locked-text);">${iconMarkup}</g>
      <text x="68" y="34" class="badge-title" fill="var(--badge-locked-text)">${safeTitle}</text>
      <text x="68" y="51" class="badge-stat" fill="var(--badge-locked-text)">${safeStat}</text>
      <rect x="68" y="64" width="84" height="5" rx="2.5" fill="var(--badge-locked-border)" />
      <rect x="68" y="64" width="${barFillWidth}" height="5" rx="2.5" fill="var(--badge-locked-text)" />
      <text x="68" y="83" class="badge-tier" fill="var(--badge-locked-text)">LOCKED · ${progressText}</text>`;
  }

  return `
    <rect x="0.5" y="0.5" width="199" height="99" rx="10" fill="var(--badge-bg)" stroke="var(--badge-border)" stroke-width="1" />
    <rect x="14" y="0.5" width="172" height="2.5" rx="1.25" fill="${tierColor}" />
    <rect x="14" y="28" width="44" height="44" rx="10" fill="var(--badge-surface)" stroke="${tierColor}" stroke-width="1.25" />
    <g transform="translate(24, 38)" style="color: ${tierColor};">${iconMarkup}</g>
    <text x="68" y="34" class="badge-title">${safeTitle}</text>
    <text x="68" y="52" class="badge-stat">${safeStat}</text>
    <rect x="68" y="64" width="66" height="19" rx="9.5" fill="var(--badge-surface)" stroke="${tierColor}" stroke-width="1" />
    <text x="101" y="77" text-anchor="middle" class="badge-tier" fill="${tierColor}">${tierText}</text>`;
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
      obsidian: '#2dd4bf',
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
      obsidian: '#0f766e',
      lockedBg: '#f6f8fa',
      lockedText: '#6e7781',
      lockedBorder: '#d8dee4',
    },
  },
  extraStyles: `
    .badge-title { fill: var(--badge-text); font-family: var(--font-family); font-size: 13px; font-weight: 700; letter-spacing: -0.01em; }
    .badge-stat { fill: var(--badge-muted); font-family: var(--font-family); font-size: 11px; font-weight: 500; }
    .badge-tier { font-family: var(--font-family); font-size: 9.5px; font-weight: 700; letter-spacing: 0.06em; }
  `,
  renderCard: renderBasicCard,
};
