import { vectorIcons } from '../../icons/vectorIcons.js';
import type { BadgeRenderContext, BadgeTheme } from '../types.js';
import { escapeSvgText, getProgressRatio, truncateText } from '../utils.js';

function renderBlueprintGrid(): string {
  const lines: string[] = [];
  for (let i = 20; i < 140; i += 20) {
    lines.push(`<line x1="${i}" y1="4" x2="${i}" y2="136" stroke="var(--badge-border)" stroke-width="0.6" opacity="0.35" />`);
    lines.push(`<line x1="4" y1="${i}" x2="136" y2="${i}" stroke="var(--badge-border)" stroke-width="0.6" opacity="0.35" />`);
  }
  return lines.join('');
}

function renderBlueprintCard(ctx: BadgeRenderContext): string {
  const iconMarkup = vectorIcons[ctx.id] ?? vectorIcons.starMagnet!;
  const safeTitle = escapeSvgText(truncateText(ctx.title.toUpperCase(), 17));
  const grid = renderBlueprintGrid();

  if (!ctx.unlocked) {
    const ratio = getProgressRatio(ctx.progress);
    const barWidth = Math.max(6, Math.round(ratio * 84));

    return `
      <rect x="0.5" y="0.5" width="139" height="139" rx="3" fill="var(--badge-locked-bg)" stroke="var(--badge-locked-border)" stroke-width="1.25" stroke-dasharray="4 3" />
      <g transform="translate(46, 28) scale(2)" style="color: var(--badge-locked-text);">${iconMarkup}</g>
      <rect x="28" y="98" width="84" height="3" fill="var(--badge-locked-border)" />
      <rect x="28" y="98" width="${barWidth}" height="3" fill="var(--badge-locked-text)" />
      <text x="70" y="121" text-anchor="middle" class="bp-title" fill="var(--badge-locked-text)">${safeTitle}</text>`;
  }

  return `
    <rect x="0.5" y="0.5" width="139" height="139" rx="3" fill="var(--badge-bg)" stroke="var(--badge-border)" stroke-width="1.5" />
    ${grid}
    <path d="M8 14V8h6M132 14V8h-6M8 126v6h6M132 126v6h-6" fill="none" stroke="var(--badge-accent)" stroke-width="1.4" />
    <circle cx="70" cy="54" r="32" fill="none" stroke="var(--badge-accent)" stroke-width="1" stroke-dasharray="3 3" opacity="0.7" />
    <g transform="translate(46, 30) scale(2)" style="color: var(--badge-text);">${iconMarkup}</g>
    <line x1="16" y1="98" x2="124" y2="98" stroke="var(--badge-border)" stroke-width="1" />
    <text x="70" y="120" text-anchor="middle" class="bp-title">${safeTitle}</text>`;
}

export const blueprintTheme: BadgeTheme = {
  name: 'blueprint',
  palettes: {
    dark: {
      bg: '#0c2340',
      surface: '#122f54',
      border: '#38bdf8',
      text: '#e0f2fe',
      muted: '#7dd3fc',
      accent: '#38bdf8',
      bronze: '#d98c4a',
      silver: '#cbd5e1',
      gold: '#facc15',
      obsidian: '#2dd4bf',
      lockedBg: '#091a30',
      lockedText: '#6482a8',
      lockedBorder: '#1e3a5f',
    },
    light: {
      bg: '#eff6ff',
      surface: '#dbeafe',
      border: '#2563eb',
      text: '#1e3a8a',
      muted: '#3b82f6',
      accent: '#1d4ed8',
      bronze: '#9a5216',
      silver: '#475569',
      gold: '#a16207',
      obsidian: '#0f766e',
      lockedBg: '#f1f5f9',
      lockedText: '#64748b',
      lockedBorder: '#93c5fd',
    },
  },
  extraStyles: `
    .bp-title { fill: var(--badge-text); font-family: "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace; font-size: 9.5px; font-weight: 700; letter-spacing: 0.04em; }
  `,
  renderCard: renderBlueprintCard,
};
