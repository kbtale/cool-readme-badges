import { characterArtworks } from '../../icons/characterIcons.js';
import type { BadgeRenderContext, BadgeTheme } from '../types.js';
import {
  isMetallicTier,
  renderTierMaterialDefs,
  renderTierTextureOverlay,
} from '../tierMaterials.js';
import { escapeSvgText, getProgressRatio, truncateText } from '../utils.js';

function renderCharacterCard(ctx: BadgeRenderContext): string {
  const art = characterArtworks[ctx.id] ?? characterArtworks.starMagnet!;
  const safeTitle = escapeSvgText(truncateText(ctx.title, 16));
  const p = `${ctx.scopeId}-${ctx.id}`;
  const [c1, c2, c3] = art.bgStops;

  if (!ctx.unlocked) {
    const ratio = getProgressRatio(ctx.progress);
    const barWidth = Math.max(8, Math.round(ratio * 84));

    return `
      <defs>
        <clipPath id="${p}-med">
          <circle cx="70" cy="54" r="43" />
        </clipPath>
        ${art.defs(p)}
      </defs>
      <rect x="0.5" y="0.5" width="139" height="139" rx="18" fill="var(--badge-locked-bg)" stroke="var(--badge-locked-border)" stroke-width="1.25" stroke-dasharray="5 3" />
      <circle cx="70" cy="54" r="43" fill="var(--badge-surface)" stroke="var(--badge-locked-border)" stroke-width="1.5" />
      <g clip-path="url(#${p}-med)" opacity="0.22">
        <g transform="translate(23, 8) scale(1.175)">${art.markup(p)}</g>
      </g>
      <rect x="28" y="103" width="84" height="3.5" rx="1.75" fill="var(--badge-locked-border)" />
      <rect x="28" y="103" width="${barWidth}" height="3.5" rx="1.75" fill="var(--badge-locked-text)" />
      <text x="70" y="124" text-anchor="middle" class="char-title" fill="var(--badge-locked-text)">${safeTitle}</text>`;
  }

  const activeTier =
    ctx.showTiers && isMetallicTier(ctx.tier) && !ctx.hasCustomBg ? ctx.tier : null;
  const cardFill = activeTier ? `url(#${p}-tbg)` : 'var(--badge-bg)';
  const cardStroke = activeTier ? `style="stroke: var(--t-${activeTier}-border)"` : 'stroke="var(--badge-border)"';
  const titleStyle = activeTier ? ` style="fill: var(--t-${activeTier}-text)"` : '';

  return `
    <defs>
      <linearGradient id="${p}-bg" x1="14%" y1="6%" x2="86%" y2="94%">
        <stop offset="0%" stop-color="${c1}" />
        <stop offset="52%" stop-color="${c2}" />
        <stop offset="100%" stop-color="${c3}" />
      </linearGradient>
      <radialGradient id="${p}-glow" cx="50%" cy="44%" r="58%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.22" />
        <stop offset="70%" stop-color="#ffffff" stop-opacity="0.04" />
        <stop offset="100%" stop-color="#090d16" stop-opacity="0.18" />
      </radialGradient>
      <linearGradient id="${p}-rim" x1="15%" y1="0%" x2="85%" y2="100%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.65" />
        <stop offset="50%" stop-color="${art.rimColor}" stop-opacity="0.35" />
        <stop offset="100%" stop-color="#090d16" stop-opacity="0.28" />
      </linearGradient>
      <filter id="${p}-drop" x="-16%" y="-14%" width="132%" height="134%">
        <feDropShadow dx="0" dy="2.2" stdDeviation="2.1" flood-color="#090d16" flood-opacity="0.34" />
      </filter>
      <clipPath id="${p}-cardclip">
        <rect x="0.5" y="0.5" width="139" height="139" rx="18" />
      </clipPath>
      <clipPath id="${p}-med">
        <circle cx="70" cy="54" r="45.5" />
      </clipPath>
      ${activeTier ? renderTierMaterialDefs(p, activeTier) : ''}
      ${art.defs(p)}
    </defs>
    <rect x="0.5" y="0.5" width="139" height="139" rx="18" fill="${cardFill}" ${cardStroke} stroke-width="1.4" />
    ${activeTier ? renderTierTextureOverlay(p, activeTier, `${p}-cardclip`) : ''}
    <circle cx="70" cy="56.5" r="46" fill="#090d16" opacity="0.2" />
    <g clip-path="url(#${p}-med)">
      <circle cx="70" cy="54" r="45.5" fill="url(#${p}-bg)" />
      <circle cx="70" cy="54" r="45.5" fill="url(#${p}-glow)" />
      <g filter="url(#${p}-drop)" transform="translate(22.5, 7.5) scale(1.185)">${art.markup(p)}</g>
      <circle cx="70" cy="54" r="44.2" fill="none" stroke="url(#${p}-rim)" stroke-width="2.4" />
    </g>
    ${activeTier ? `<circle cx="70" cy="54" r="46" fill="none" style="stroke: var(--t-${activeTier}-border)" stroke-width="2.2" opacity="0.82" />` : ''}
    <text x="70" y="123" text-anchor="middle" class="char-title"${titleStyle}>${safeTitle}</text>`;
}

export const charactersTheme: BadgeTheme = {
  name: 'characters',
  palettes: {
    dark: {
      bg: '#11151d',
      surface: '#1b2230',
      border: '#2d3748',
      text: '#f8fafc',
      muted: '#94a3b8',
      accent: '#38bdf8',
      bronze: '#d98c4a',
      silver: '#cbd5e1',
      gold: '#facc15',
      obsidian: '#a855f7',
      lockedBg: '#111520',
      lockedText: '#64748b',
      lockedBorder: '#283044',
    },
    light: {
      bg: '#ffffff',
      surface: '#f1f5f9',
      border: '#d8dee4',
      text: '#0f172a',
      muted: '#475569',
      accent: '#0284c7',
      bronze: '#9a5216',
      silver: '#475569',
      gold: '#a16207',
      obsidian: '#6d28d9',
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
