import { vectorIcons } from '../../icons/vectorIcons.js';
import type { BadgeRenderContext, BadgeTheme } from '../types.js';
import { escapeSvgText, getProgressRatio, truncateText } from '../utils.js';

const BADGE_ACCENTS: Record<string, string> = {
  nightOwl: '#58a6ff',
  earlyBird: '#f0883e',
  weekendWarrior: '#f78166',
  marathoner: '#fb8500',
  sprinter: '#e3b341',
  polyglot: '#39c5cf',
  omniglot: '#2dd4bf',
  wordsmith: '#79c0ff',
  codeDiet: '#3fb950',
  mergeMaster: '#38bdf8',
  hawkEye: '#2dd4bf',
  bugHunter: '#f85149',
  necromancer: '#d29922',
  teamPlayer: '#58a6ff',
  explorer: '#56d364',
  starMagnet: '#e3b341',
  trendSetter: '#f778ba',
  socialButterfly: '#fb7185',
  soloArtist: '#a5d6ff',
  archivist: '#d4a373',
};

function renderBasicCard(ctx: BadgeRenderContext): string {
  const iconMarkup = vectorIcons[ctx.id] ?? vectorIcons.starMagnet!;
  const safeTitle = escapeSvgText(truncateText(ctx.title, 16));
  const iconColor = BADGE_ACCENTS[ctx.id] ?? 'var(--badge-accent)';

  if (!ctx.unlocked) {
    const ratio = getProgressRatio(ctx.progress);
    const barWidth = Math.max(6, Math.round(ratio * 84));

    return `
      <rect x="0.5" y="0.5" width="139" height="139" rx="14" fill="var(--badge-locked-bg)" stroke="var(--badge-locked-border)" stroke-width="1" stroke-dasharray="4 3" />
      <rect x="34" y="20" width="72" height="72" rx="16" fill="var(--badge-surface)" stroke="var(--badge-locked-border)" stroke-width="1" />
      <g transform="translate(46, 32) scale(2)" style="color: var(--badge-locked-text);">${iconMarkup}</g>
      <rect x="28" y="100" width="84" height="3" rx="1.5" fill="var(--badge-locked-border)" />
      <rect x="28" y="100" width="${barWidth}" height="3" rx="1.5" fill="var(--badge-locked-text)" />
      <text x="70" y="122" text-anchor="middle" class="badge-title" fill="var(--badge-locked-text)">${safeTitle}</text>`;
  }

  return `
    <rect x="0.5" y="0.5" width="139" height="139" rx="14" fill="var(--badge-bg)" stroke="var(--badge-border)" stroke-width="1" />
    <rect x="32" y="20" width="76" height="76" rx="18" fill="var(--badge-surface)" stroke="var(--badge-border)" stroke-width="1" />
    <g transform="translate(46, 34) scale(2)" style="color: ${iconColor};">${iconMarkup}</g>
    <text x="70" y="120" text-anchor="middle" class="badge-title">${safeTitle}</text>`;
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
    .badge-title { fill: var(--badge-text); font-family: var(--font-family); font-size: 12.5px; font-weight: 600; letter-spacing: -0.01em; }
  `,
  renderCard: renderBasicCard,
};
