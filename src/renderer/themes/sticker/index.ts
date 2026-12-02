import { vectorIcons } from '../../icons/vectorIcons.js';
import type { BadgeRenderContext, BadgeTheme } from '../types.js';
import { escapeSvgText, getProgressRatio, truncateText } from '../utils.js';

const STICKER_COLORS: Record<string, string> = {
  nightOwl: '#2563eb',
  earlyBird: '#ea580c',
  weekendWarrior: '#dc2626',
  marathoner: '#d97706',
  sprinter: '#ca8a04',
  polyglot: '#0891b2',
  omniglot: '#0d9488',
  wordsmith: '#0284c7',
  codeDiet: '#16a34a',
  mergeMaster: '#0369a1',
  hawkEye: '#0f766e',
  bugHunter: '#e11d48',
  necromancer: '#b45309',
  teamPlayer: '#2563eb',
  explorer: '#15803d',
  starMagnet: '#d97706',
  trendSetter: '#db2777',
  socialButterfly: '#e11d48',
  soloArtist: '#334155',
  archivist: '#92400e',
};

function renderStickerCard(ctx: BadgeRenderContext): string {
  const iconMarkup = vectorIcons[ctx.id] ?? vectorIcons.starMagnet!;
  const safeTitle = escapeSvgText(truncateText(ctx.title, 16));
  const fillBg = STICKER_COLORS[ctx.id] ?? 'var(--badge-accent)';

  if (!ctx.unlocked) {
    const ratio = getProgressRatio(ctx.progress);
    const barWidth = Math.max(6, Math.round(ratio * 80));

    return `
      <rect x="6" y="6" width="130" height="130" rx="22" fill="var(--badge-locked-border)" />
      <rect x="2" y="2" width="130" height="130" rx="22" fill="var(--badge-locked-bg)" stroke="var(--badge-locked-border)" stroke-width="3" />
      <g transform="translate(43, 25) scale(2)" style="color: var(--badge-locked-text);">${iconMarkup}</g>
      <rect x="27" y="94" width="80" height="4" rx="2" fill="var(--badge-locked-border)" />
      <rect x="27" y="94" width="${barWidth}" height="4" rx="2" fill="var(--badge-locked-text)" />
      <text x="67" y="116" text-anchor="middle" class="sticker-title" fill="var(--badge-locked-text)">${safeTitle}</text>`;
  }

  return `
    <rect x="6" y="6" width="130" height="130" rx="22" fill="#0f172a" opacity="0.32" />
    <rect x="2" y="2" width="130" height="130" rx="22" fill="var(--badge-bg)" stroke="var(--badge-border)" stroke-width="3.5" />
    <circle cx="67" cy="52" r="34" fill="${fillBg}" />
    <g transform="translate(43, 28) scale(2)" style="color: #ffffff;">${iconMarkup}</g>
    <text x="67" y="114" text-anchor="middle" class="sticker-title">${safeTitle}</text>`;
}

export const stickerTheme: BadgeTheme = {
  name: 'sticker',
  palettes: {
    dark: {
      bg: '#18181b',
      surface: '#27272a',
      border: '#f8fafc',
      text: '#fafafa',
      muted: '#a1a1aa',
      accent: '#38bdf8',
      bronze: '#d98c4a',
      silver: '#cbd5e1',
      gold: '#facc15',
      obsidian: '#2dd4bf',
      lockedBg: '#18181b',
      lockedText: '#71717a',
      lockedBorder: '#3f3f46',
    },
    light: {
      bg: '#ffffff',
      surface: '#f8fafc',
      border: '#0f172a',
      text: '#0f172a',
      muted: '#475569',
      accent: '#0284c7',
      bronze: '#9a5216',
      silver: '#475569',
      gold: '#a16207',
      obsidian: '#0f766e',
      lockedBg: '#f4f4f5',
      lockedText: '#71717a',
      lockedBorder: '#a1a1aa',
    },
  },
  extraStyles: `
    .sticker-title { fill: var(--badge-text); font-family: var(--font-family); font-size: 12.5px; font-weight: 800; letter-spacing: -0.01em; }
  `,
  renderCard: renderStickerCard,
};
