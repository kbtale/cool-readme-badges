import { vectorIcons } from '../../icons/vectorIcons.js';
import type { BadgeRenderContext, BadgeTheme } from '../types.js';
import {
  escapeSvgText,
  formatTierLabel,
  getProgressRatio,
  getTierColorVar,
  truncateText,
} from '../utils.js';

function renderMinimalCard(ctx: BadgeRenderContext): string {
  const iconMarkup = vectorIcons[ctx.id] ?? vectorIcons.starMagnet!;
  const safeTitle = escapeSvgText(truncateText(ctx.title, 18));
  const safeStat = escapeSvgText(truncateText(ctx.statLabel, 22));
  const tierColor = getTierColorVar(ctx.tier);
  const tierText = formatTierLabel(ctx.tier);

  if (!ctx.unlocked) {
    const ratio = getProgressRatio(ctx.progress);
    const barFillWidth = Math.max(4, Math.round(ratio * 116));
    const progressText = escapeSvgText(`${ctx.progress.current}/${ctx.progress.target}`);

    return `
      <rect x="0.5" y="0.5" width="199" height="99" rx="2" fill="var(--badge-locked-bg)" stroke="var(--badge-locked-border)" stroke-width="1" />
      <rect x="0.5" y="0.5" width="3" height="99" fill="var(--badge-locked-border)" />
      <g transform="translate(18, 24)" style="color: var(--badge-locked-text);">${iconMarkup}</g>
      <text x="54" y="32" class="minimal-title" fill="var(--badge-locked-text)">${safeTitle}</text>
      <text x="54" y="49" class="minimal-stat" fill="var(--badge-locked-text)">${safeStat}</text>
      <rect x="54" y="65" width="116" height="3" fill="var(--badge-locked-border)" />
      <rect x="54" y="65" width="${barFillWidth}" height="3" fill="var(--badge-locked-text)" />
      <text x="54" y="83" class="minimal-tier" fill="var(--badge-locked-text)">LOCKED ${progressText}</text>`;
  }

  return `
    <rect x="0.5" y="0.5" width="199" height="99" rx="2" fill="var(--badge-bg)" stroke="var(--badge-border)" stroke-width="1" />
    <rect x="0.5" y="0.5" width="3" height="99" fill="${tierColor}" />
    <g transform="translate(18, 24)" style="color: ${tierColor};">${iconMarkup}</g>
    <text x="54" y="32" class="minimal-title">${safeTitle}</text>
    <text x="54" y="50" class="minimal-stat">${safeStat}</text>
    <line x1="54" y1="63" x2="184" y2="63" stroke="var(--badge-border)" stroke-width="1" />
    <rect x="54" y="73" width="6" height="6" fill="${tierColor}" />
    <text x="66" y="79" class="minimal-tier" fill="${tierColor}">${tierText} TIER</text>`;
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
      obsidian: '#14b8a6',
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
      obsidian: '#0f766e',
      lockedBg: '#f9fafb',
      lockedText: '#6b7280',
      lockedBorder: '#e5e7eb',
    },
  },
  extraStyles: `
    .minimal-title { fill: var(--badge-text); font-family: var(--font-family); font-size: 13px; font-weight: 600; letter-spacing: -0.015em; }
    .minimal-stat { fill: var(--badge-muted); font-family: var(--font-family); font-size: 11px; font-weight: 400; }
    .minimal-tier { font-family: var(--font-family); font-size: 9px; font-weight: 700; letter-spacing: 0.1em; }
  `,
  renderCard: renderMinimalCard,
};
