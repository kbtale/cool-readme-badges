import { characterArtworks } from '../../icons/characterIcons.js';
import type { BadgeRenderContext, BadgeTheme } from '../types.js';
import { escapeSvgText, getProgressRatio, truncateText } from '../utils.js';

function renderCharacterCard(ctx: BadgeRenderContext): string {
  const art = characterArtworks[ctx.id] ?? characterArtworks.starMagnet!;
  const safeTitle = escapeSvgText(truncateText(ctx.title, 16));

  if (!ctx.unlocked) {
    const ratio = getProgressRatio(ctx.progress);
    const barWidth = Math.max(6, Math.round(ratio * 84));

    return `
      <rect x="0.5" y="0.5" width="139" height="139" rx="18" fill="var(--badge-locked-bg)" stroke="var(--badge-locked-border)" stroke-width="1.5" stroke-dasharray="5 3" />
      <circle cx="70" cy="52" r="39" fill="var(--badge-surface)" />
      <g transform="translate(30, 12)" opacity="0.24">${art.markup}</g>
      <rect x="28" y="99" width="84" height="3.5" rx="1.75" fill="var(--badge-locked-border)" />
      <rect x="28" y="99" width="${barWidth}" height="3.5" rx="1.75" fill="var(--badge-locked-text)" />
      <text x="70" y="121" text-anchor="middle" class="char-title" fill="var(--badge-locked-text)">${safeTitle}</text>`;
  }

  return `
    <rect x="0.5" y="0.5" width="139" height="139" rx="18" fill="var(--badge-bg)" stroke="var(--badge-border)" stroke-width="1.5" />
    <circle cx="70" cy="52" r="41" fill="${art.backdrop}" opacity="0.92" />
    <circle cx="70" cy="52" r="41" fill="none" stroke="var(--badge-border)" stroke-width="1.2" opacity="0.7" />
    <g transform="translate(30, 12)">${art.markup}</g>
    <text x="70" y="120" text-anchor="middle" class="char-title">${safeTitle}</text>`;
}

export const charactersTheme: BadgeTheme = {
  name: 'characters',
  palettes: {
    dark: {
      bg: '#131722',
      surface: '#1c2333',
      border: '#2d3748',
      text: '#f8fafc',
      muted: '#94a3b8',
      accent: '#38bdf8',
      bronze: '#d98c4a',
      silver: '#cbd5e1',
      gold: '#facc15',
      obsidian: '#2dd4bf',
      lockedBg: '#111520',
      lockedText: '#64748b',
      lockedBorder: '#283044',
    },
    light: {
      bg: '#ffffff',
      surface: '#f1f5f9',
      border: '#cbd5e1',
      text: '#0f172a',
      muted: '#475569',
      accent: '#0284c7',
      bronze: '#9a5216',
      silver: '#475569',
      gold: '#a16207',
      obsidian: '#0f766e',
      lockedBg: '#f8fafc',
      lockedText: '#64748b',
      lockedBorder: '#cbd5e1',
    },
  },
  extraStyles: `
    .char-title { fill: var(--badge-text); font-family: var(--font-family); font-size: 12.5px; font-weight: 700; letter-spacing: -0.01em; }
  `,
  renderCard: renderCharacterCard,
};
