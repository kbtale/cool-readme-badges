import { renderPixelIcon } from '../../icons/pixelIcons.js';
import type { BadgeRenderContext, BadgeTheme } from '../types.js';
import { escapeSvgText, getProgressRatio, truncateText } from '../utils.js';

function renderPixelFrame(bgVar: string, borderVar: string, innerVar: string): string {
  return `
    <rect x="4" y="0" width="132" height="140" fill="${borderVar}" shape-rendering="crispEdges" />
    <rect x="0" y="4" width="140" height="132" fill="${borderVar}" shape-rendering="crispEdges" />
    <rect x="4" y="4" width="132" height="132" fill="${bgVar}" shape-rendering="crispEdges" />
    <rect x="8" y="8" width="124" height="124" fill="none" stroke="${innerVar}" stroke-width="2" shape-rendering="crispEdges" />`;
}

function renderRetroPixelCard(ctx: BadgeRenderContext): string {
  const sprite = renderPixelIcon(ctx.id, 7);
  const safeTitle = escapeSvgText(truncateText(ctx.title.toUpperCase(), 17));

  if (!ctx.unlocked) {
    const ratio = getProgressRatio(ctx.progress);
    const filledSegments = Math.max(1, Math.round(ratio * 8));
    const segments = Array.from({ length: 8 }, (_, idx) => {
      const segFill = idx < filledSegments ? 'var(--badge-locked-text)' : 'var(--badge-locked-border)';
      return `<rect x="${26 + idx * 11}" y="98" width="8" height="5" fill="${segFill}" shape-rendering="crispEdges" />`;
    }).join('');

    return `
      ${renderPixelFrame('var(--badge-locked-bg)', 'var(--badge-locked-border)', 'var(--badge-locked-border)')}
      <g transform="translate(42, 26)" style="color: var(--badge-locked-text);" shape-rendering="crispEdges">${sprite}</g>
      ${segments}
      <text x="70" y="121" text-anchor="middle" class="pixel-title" fill="var(--badge-locked-text)">${safeTitle}</text>`;
  }

  return `
    ${renderPixelFrame('var(--badge-bg)', 'var(--badge-border)', 'var(--badge-accent)')}
    <g transform="translate(42, 26)" style="color: var(--badge-accent);" shape-rendering="crispEdges">${sprite}</g>
    <text x="70" y="119" text-anchor="middle" class="pixel-title">${safeTitle}</text>`;
}

export const retroPixelTheme: BadgeTheme = {
  name: 'retro-pixel',
  palettes: {
    dark: {
      bg: '#141824',
      surface: '#1d2436',
      border: '#3b486b',
      text: '#f8fafc',
      muted: '#94a3b8',
      accent: '#38bdf8',
      bronze: '#e08e45',
      silver: '#cbd5e1',
      gold: '#facc15',
      obsidian: '#2dd4bf',
      lockedBg: '#121520',
      lockedText: '#64748b',
      lockedBorder: '#283148',
    },
    light: {
      bg: '#f8f5ec',
      surface: '#ece6d6',
      border: '#334155',
      text: '#0f172a',
      muted: '#475569',
      accent: '#0369a1',
      bronze: '#9a3412',
      silver: '#475569',
      gold: '#a16207',
      obsidian: '#0f766e',
      lockedBg: '#f1ede2',
      lockedText: '#64748b',
      lockedBorder: '#94a3b8',
    },
  },
  extraStyles: `
    .pixel-title { fill: var(--badge-text); font-family: "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace; font-size: 9.5px; font-weight: 700; letter-spacing: 0.02em; }
  `,
  renderCard: renderRetroPixelCard,
};
