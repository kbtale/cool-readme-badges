import { vectorIcons } from '../../icons/vectorIcons.js';
import type { BadgeRenderContext, BadgeTheme } from '../types.js';
import { escapeSvgText, getProgressRatio, truncateText } from '../utils.js';

const CLAY_TINTS: Record<string, string> = {
  nightOwl: '#60a5fa',
  earlyBird: '#fb923c',
  weekendWarrior: '#f87171',
  marathoner: '#f59e0b',
  sprinter: '#eab308',
  polyglot: '#2dd4bf',
  omniglot: '#38bdf8',
  wordsmith: '#60a5fa',
  codeDiet: '#4ade80',
  mergeMaster: '#38bdf8',
  hawkEye: '#14b8a6',
  bugHunter: '#fb7185',
  necromancer: '#f59e0b',
  teamPlayer: '#60a5fa',
  explorer: '#34d399',
  starMagnet: '#facc15',
  trendSetter: '#f472b6',
  socialButterfly: '#fb7185',
  soloArtist: '#94a3b8',
  archivist: '#d97706',
};

function renderClayCard(ctx: BadgeRenderContext): string {
  const iconMarkup = vectorIcons[ctx.id] ?? vectorIcons.starMagnet!;
  const safeTitle = escapeSvgText(truncateText(ctx.title, 16));
  const tint = CLAY_TINTS[ctx.id] ?? 'var(--badge-accent)';

  if (!ctx.unlocked) {
    const ratio = getProgressRatio(ctx.progress);
    const barWidth = Math.max(8, Math.round(ratio * 80));

    return `
      <rect x="2" y="4" width="136" height="134" rx="28" fill="var(--badge-locked-border)" />
      <rect x="2" y="1" width="136" height="133" rx="28" fill="var(--badge-locked-bg)" stroke="var(--badge-locked-border)" stroke-width="1.5" />
      <rect x="34" y="20" width="72" height="72" rx="22" fill="var(--badge-surface)" stroke="var(--badge-locked-border)" stroke-width="1.5" />
      <g transform="translate(46, 32) scale(2)" style="color: var(--badge-locked-text);">${iconMarkup}</g>
      <rect x="30" y="99" width="80" height="4" rx="2" fill="var(--badge-locked-border)" />
      <rect x="30" y="99" width="${barWidth}" height="4" rx="2" fill="var(--badge-locked-text)" />
      <text x="70" y="120" text-anchor="middle" class="clay-title" fill="var(--badge-locked-text)">${safeTitle}</text>`;
  }

  return `
    <rect x="2" y="5" width="136" height="134" rx="28" fill="#0f172a" opacity="0.22" />
    <rect x="2" y="1" width="136" height="133" rx="28" fill="var(--badge-bg)" stroke="var(--badge-border)" stroke-width="1.5" />
    <path d="M26 7 H114" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.38" />
    <rect x="32" y="21" width="76" height="74" rx="24" fill="#0f172a" opacity="0.16" />
    <rect x="32" y="18" width="76" height="74" rx="24" fill="var(--badge-surface)" stroke="${tint}" stroke-width="2" />
    <path d="M46 23 H94" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" opacity="0.42" />
    <g transform="translate(46, 31) scale(2)" style="color: ${tint};">${iconMarkup}</g>
    <text x="70" y="117" text-anchor="middle" class="clay-title">${safeTitle}</text>`;
}

export const clayTheme: BadgeTheme = {
  name: 'clay',
  palettes: {
    dark: {
      bg: '#1e2430',
      surface: '#283142',
      border: '#374151',
      text: '#f8fafc',
      muted: '#94a3b8',
      accent: '#38bdf8',
      bronze: '#d98c4a',
      silver: '#cbd5e1',
      gold: '#facc15',
      obsidian: '#2dd4bf',
      lockedBg: '#181d27',
      lockedText: '#64748b',
      lockedBorder: '#2a3242',
    },
    light: {
      bg: '#f4f1ea',
      surface: '#fffdf9',
      border: '#e5dfd2',
      text: '#1e293b',
      muted: '#64748b',
      accent: '#0284c7',
      bronze: '#9a5216',
      silver: '#475569',
      gold: '#a16207',
      obsidian: '#0f766e',
      lockedBg: '#ece8df',
      lockedText: '#64748b',
      lockedBorder: '#d6d0c4',
    },
  },
  extraStyles: `
    .clay-title { fill: var(--badge-text); font-family: var(--font-family); font-size: 12.5px; font-weight: 700; letter-spacing: -0.01em; }
  `,
  renderCard: renderClayCard,
};
