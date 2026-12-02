import { renderPixelIcon } from '../../icons/pixelIcons.js';
import type { BadgeRenderContext, BadgeTheme } from '../types.js';
import {
  escapeSvgText,
  formatTierLabel,
  getProgressRatio,
  getTierColorVar,
  truncateText,
} from '../utils.js';

function renderPixelFrame(bgVar: string, borderVar: string, innerVar: string): string {
  return `
    <rect x="4" y="0" width="192" height="100" fill="${borderVar}" shape-rendering="crispEdges" />
    <rect x="0" y="4" width="200" height="92" fill="${borderVar}" shape-rendering="crispEdges" />
    <rect x="4" y="4" width="192" height="92" fill="${bgVar}" shape-rendering="crispEdges" />
    <rect x="8" y="8" width="184" height="84" fill="none" stroke="${innerVar}" stroke-width="2" shape-rendering="crispEdges" />`;
}

function renderRetroPixelCard(ctx: BadgeRenderContext): string {
  const sprite = renderPixelIcon(ctx.id, 3);
  const safeTitle = escapeSvgText(truncateText(ctx.title.toUpperCase(), 15));
  const safeStat = escapeSvgText(truncateText(ctx.statLabel, 18));
  const tierColor = getTierColorVar(ctx.tier);
  const tierText = formatTierLabel(ctx.tier);

  if (!ctx.unlocked) {
    const ratio = getProgressRatio(ctx.progress);
    const filledSegments = Math.max(1, Math.round(ratio * 10));
    const segments = Array.from({ length: 10 }, (_, idx) => {
      const segFill = idx < filledSegments ? 'var(--badge-locked-text)' : 'var(--badge-locked-border)';
      return `<rect x="${66 + idx * 11}" y="64" width="8" height="6" fill="${segFill}" shape-rendering="crispEdges" />`;
    }).join('');

    return `
      ${renderPixelFrame('var(--badge-locked-bg)', 'var(--badge-locked-border)', 'var(--badge-locked-border)')}
      <rect x="16" y="28" width="40" height="40" fill="var(--badge-surface)" stroke="var(--badge-locked-border)" stroke-width="2" shape-rendering="crispEdges" />
      <g transform="translate(24, 36)" style="color: var(--badge-locked-text);" shape-rendering="crispEdges">${sprite}</g>
      <text x="66" y="34" class="pixel-title" fill="var(--badge-locked-text)">${safeTitle}</text>
      <text x="66" y="51" class="pixel-stat" fill="var(--badge-locked-text)">${safeStat}</text>
      ${segments}
      <text x="66" y="84" class="pixel-tier" fill="var(--badge-locked-text)">[LOCKED ${ctx.progress.current}/${ctx.progress.target}]</text>`;
  }

  return `
    ${renderPixelFrame('var(--badge-bg)', 'var(--badge-border)', tierColor)}
    <rect x="16" y="28" width="40" height="40" fill="var(--badge-surface)" stroke="${tierColor}" stroke-width="2" shape-rendering="crispEdges" />
    <g transform="translate(24, 36)" style="color: ${tierColor};" shape-rendering="crispEdges">${sprite}</g>
    <text x="66" y="34" class="pixel-title">${safeTitle}</text>
    <text x="66" y="52" class="pixel-stat">${safeStat}</text>
    <rect x="66" y="64" width="82" height="18" fill="var(--badge-surface)" stroke="${tierColor}" stroke-width="2" shape-rendering="crispEdges" />
    <text x="107" y="76" text-anchor="middle" class="pixel-tier" fill="${tierColor}">[${tierText}]</text>`;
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
    .pixel-title { fill: var(--badge-text); font-family: "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace; font-size: 11px; font-weight: 700; letter-spacing: 0.03em; }
    .pixel-stat { fill: var(--badge-muted); font-family: "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace; font-size: 10px; font-weight: 500; }
    .pixel-tier { font-family: "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace; font-size: 9.5px; font-weight: 700; letter-spacing: 0.04em; }
  `,
  renderCard: renderRetroPixelCard,
};
