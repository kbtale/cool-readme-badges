import type { BadgeTier } from '../../calculators/types.js';

export interface TierSurfaceTokens {
  hi: string;
  mid: string;
  lo: string;
  border: string;
  text: string;
  tex: string;
}

export type TierMaterialSet = Record<BadgeTier, TierSurfaceTokens>;

export const TIER_MATERIALS_LIGHT: TierMaterialSet = {
  bronze: {
    hi: '#fdf3e7',
    mid: '#f2dac1',
    lo: '#dfba96',
    border: '#b8733b',
    text: '#3b1f0b',
    tex: '#a85d24',
  },
  silver: {
    hi: '#fafcfe',
    mid: '#e3ebf5',
    lo: '#c8d5e6',
    border: '#7c8fa8',
    text: '#0f1c2e',
    tex: '#526580',
  },
  gold: {
    hi: '#fffce6',
    mid: '#fae59e',
    lo: '#e7c156',
    border: '#be8b14',
    text: '#3a2503',
    tex: '#9e6c08',
  },
  obsidian: {
    hi: '#efe6ff',
    mid: '#d8c3fb',
    lo: '#b896f2',
    border: '#6d28d9',
    text: '#1d093d',
    tex: '#5b21b6',
  },
};

export const TIER_MATERIALS_DARK: TierMaterialSet = {
  bronze: {
    hi: '#4c2e1c',
    mid: '#321d11',
    lo: '#1f110a',
    border: '#c27840',
    text: '#fdf3e7',
    tex: '#e8a268',
  },
  silver: {
    hi: '#3a4659',
    mid: '#252e3d',
    lo: '#171d29',
    border: '#94a8c4',
    text: '#f8fafc',
    tex: '#cbd5e1',
  },
  gold: {
    hi: '#523e13',
    mid: '#36280a',
    lo: '#211705',
    border: '#eab308',
    text: '#fef9c3',
    tex: '#fde047',
  },
  obsidian: {
    hi: '#3a1d6b',
    mid: '#221044',
    lo: '#120826',
    border: '#a855f7',
    text: '#f5f3ff',
    tex: '#c084fc',
  },
};

const TIERS: readonly BadgeTier[] = ['bronze', 'silver', 'gold', 'obsidian'];

export function buildTierMaterialVars(materials: TierMaterialSet): string {
  return TIERS.map((tier) => {
    const t = materials[tier];
    return `
      --t-${tier}-hi: ${t.hi};
      --t-${tier}-mid: ${t.mid};
      --t-${tier}-lo: ${t.lo};
      --t-${tier}-border: ${t.border};
      --t-${tier}-text: ${t.text};
      --t-${tier}-tex: ${t.tex};`;
  }).join('');
}

export function renderTierMaterialDefs(prefix: string, tier: BadgeTier): string {
  const grad = `
    <linearGradient id="${prefix}-tbg" x1="10%" y1="6%" x2="90%" y2="96%">
      <stop offset="0%" style="stop-color: var(--t-${tier}-hi)" />
      <stop offset="54%" style="stop-color: var(--t-${tier}-mid)" />
      <stop offset="100%" style="stop-color: var(--t-${tier}-lo)" />
    </linearGradient>
    <radialGradient id="${prefix}-trbg" cx="28%" cy="20%" r="86%">
      <stop offset="0%" style="stop-color: var(--t-${tier}-hi)" />
      <stop offset="56%" style="stop-color: var(--t-${tier}-mid)" />
      <stop offset="100%" style="stop-color: var(--t-${tier}-lo)" />
    </radialGradient>
    <linearGradient id="${prefix}-tsheen" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.34" />
      <stop offset="42%" stop-color="#ffffff" stop-opacity="0.06" />
      <stop offset="58%" style="stop-color: var(--t-${tier}-tex)" stop-opacity="0.1" />
      <stop offset="100%" stop-color="#090d16" stop-opacity="0.08" />
    </linearGradient>`;

  if (tier === 'bronze') {
    return `${grad}
    <pattern id="${prefix}-ttex" width="12" height="12" patternUnits="userSpaceOnUse">
      <circle cx="3" cy="3" r="1.2" style="fill: var(--t-bronze-tex)" opacity="0.11" />
      <circle cx="9" cy="8.5" r="1.5" style="fill: var(--t-bronze-tex)" opacity="0.08" />
      <circle cx="8.5" cy="2.5" r="0.7" fill="#ffffff" opacity="0.16" />
    </pattern>`;
  }

  if (tier === 'silver') {
    return `${grad}
    <pattern id="${prefix}-ttex" width="16" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-14)">
      <line x1="0" y1="1.5" x2="16" y2="1.5" style="stroke: var(--t-silver-tex)" stroke-width="0.65" opacity="0.13" />
      <line x1="0" y1="4.5" x2="16" y2="4.5" stroke="#ffffff" stroke-width="0.5" opacity="0.18" />
    </pattern>`;
  }

  if (tier === 'gold') {
    return `${grad}
    <pattern id="${prefix}-ttex" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
      <line x1="0" y1="3.5" x2="14" y2="3.5" style="stroke: var(--t-gold-tex)" stroke-width="0.6" opacity="0.12" />
      <line x1="7" y1="0" x2="7" y2="14" stroke="#ffffff" stroke-width="0.55" opacity="0.18" />
    </pattern>`;
  }

  return `${grad}
    <pattern id="${prefix}-ttex" width="28" height="28" patternUnits="userSpaceOnUse">
      <polygon points="0,0 16,0 8,14" style="fill: var(--t-obsidian-tex)" opacity="0.12" />
      <polygon points="16,0 28,12 14,22" fill="#ffffff" opacity="0.07" />
      <polygon points="0,14 14,22 6,28 0,28" style="fill: var(--t-obsidian-tex)" opacity="0.1" />
      <path d="M0 14L16 0M14 22L28 12" style="stroke: var(--t-obsidian-tex)" stroke-width="0.55" opacity="0.22" />
    </pattern>`;
}

export function renderTierTextureOverlay(prefix: string, tier: BadgeTier, clipId: string): string {
  const facetOverlay =
    tier === 'obsidian'
      ? `<polygon points="0,0 82,0 32,76 0,48" fill="#ffffff" opacity="0.09" />
         <polygon points="140,140 56,140 108,58 140,86" style="fill: var(--t-obsidian-tex)" opacity="0.16" />
         <line x1="0" y1="54" x2="86" y2="0" stroke="#ffffff" stroke-width="0.8" opacity="0.22" />
         <line x1="52" y1="140" x2="140" y2="72" style="stroke: var(--t-obsidian-border)" stroke-width="0.8" opacity="0.28" />`
      : tier === 'gold'
        ? `<polygon points="-10,96 96,-10 124,-10 18,96" fill="#ffffff" opacity="0.16" />
           <polygon points="34,140 140,34 152,34 46,140" fill="#ffffff" opacity="0.09" />`
        : tier === 'silver'
          ? `<polygon points="-10,84 84,-10 108,-10 14,84" fill="#ffffff" opacity="0.2" />
             <polygon points="44,140 140,44 154,44 58,140" fill="#ffffff" opacity="0.1" />`
          : `<ellipse cx="32" cy="24" rx="52" ry="26" fill="#ffffff" opacity="0.12" />
             <ellipse cx="112" cy="118" rx="46" ry="24" style="fill: var(--t-bronze-tex)" opacity="0.1" />`;

  return `
    <g clip-path="url(#${clipId})">
      <rect x="0" y="0" width="140" height="140" fill="url(#${prefix}-ttex)" />
      <rect x="0" y="0" width="140" height="140" fill="url(#${prefix}-tsheen)" />
      ${facetOverlay}
    </g>`;
}
