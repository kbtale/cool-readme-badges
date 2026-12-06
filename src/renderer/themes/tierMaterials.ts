import type { BadgeTier } from '../../calculators/types.js';

export type MetallicTier = Exclude<BadgeTier, 'base'>;

export function isMetallicTier(tier: BadgeTier | null): tier is MetallicTier {
  return tier === 'bronze' || tier === 'silver' || tier === 'gold' || tier === 'obsidian';
}

export interface TierSurfaceTokens {
  hi: string;
  mid: string;
  lo: string;
  border: string;
  text: string;
  tex: string;
  deep: string;
  sheenA: string;
  sheenB: string;
}

export type TierMaterialSet = Record<MetallicTier, TierSurfaceTokens>;

export const TIER_MATERIALS_LIGHT: TierMaterialSet = {
  bronze: {
    hi: '#fef4e8',
    mid: '#f0d3b2',
    lo: '#d8a574',
    border: '#b56c32',
    text: '#381c09',
    tex: '#9e531d',
    deep: '#7c3910',
    sheenA: '#fff8ef',
    sheenB: '#e59a54',
  },
  silver: {
    hi: '#fcfdff',
    mid: '#e1e9f4',
    lo: '#c0cfe2',
    border: '#7185a1',
    text: '#0c192b',
    tex: '#4e6380',
    deep: '#334155',
    sheenA: '#ffffff',
    sheenB: '#94a3b8',
  },
  gold: {
    hi: '#fffde3',
    mid: '#f9df86',
    lo: '#e2b33b',
    border: '#b8820c',
    text: '#352002',
    tex: '#996406',
    deep: '#713f12',
    sheenA: '#fffef2',
    sheenB: '#f59e0b',
  },
  obsidian: {
    hi: '#ebe4f7',
    mid: '#c6b0ea',
    lo: '#a184db',
    border: '#5b21b6',
    text: '#14042c',
    tex: '#4c1d95',
    deep: '#24074d',
    sheenA: '#c026d3',
    sheenB: '#4f46e5',
  },
};

export const TIER_MATERIALS_DARK: TierMaterialSet = {
  bronze: {
    hi: '#5a341d',
    mid: '#371e10',
    lo: '#1d0f08',
    border: '#cf8246',
    text: '#fef3e6',
    tex: '#eca66d',
    deep: '#100703',
    sheenA: '#f7c496',
    sheenB: '#c26d2d',
  },
  silver: {
    hi: '#455369',
    mid: '#293345',
    lo: '#151b26',
    border: '#9fb3cf',
    text: '#f8fafc',
    tex: '#d8e3f2',
    deep: '#0b0f17',
    sheenA: '#f1f5f9',
    sheenB: '#7c93b5',
  },
  gold: {
    hi: '#644914',
    mid: '#3d2c09',
    lo: '#211604',
    border: '#f0bc1a',
    text: '#fefae0',
    tex: '#fde047',
    deep: '#120b01',
    sheenA: '#fef08a',
    sheenB: '#d97706',
  },
  obsidian: {
    hi: '#3c1970',
    mid: '#1c0b3a',
    lo: '#0b0419',
    border: '#a855f7',
    text: '#f5f3ff',
    tex: '#c084fc',
    deep: '#05010d',
    sheenA: '#e879f9',
    sheenB: '#6366f1',
  },
};

const METALLIC_TIERS: readonly MetallicTier[] = ['bronze', 'silver', 'gold', 'obsidian'];

export function buildTierMaterialVars(materials: TierMaterialSet): string {
  return METALLIC_TIERS.map((tier) => {
    const t = materials[tier];
    return `
      --t-${tier}-hi: ${t.hi};
      --t-${tier}-mid: ${t.mid};
      --t-${tier}-lo: ${t.lo};
      --t-${tier}-border: ${t.border};
      --t-${tier}-text: ${t.text};
      --t-${tier}-tex: ${t.tex};
      --t-${tier}-deep: ${t.deep};
      --t-${tier}-sheen-a: ${t.sheenA};
      --t-${tier}-sheen-b: ${t.sheenB};`;
  }).join('');
}

export function renderTierMaterialDefs(prefix: string, tier: MetallicTier): string {
  const baseGrads = `
    <linearGradient id="${prefix}-tbg" x1="8%" y1="4%" x2="92%" y2="96%">
      <stop offset="0%" style="stop-color: var(--t-${tier}-hi)" />
      <stop offset="52%" style="stop-color: var(--t-${tier}-mid)" />
      <stop offset="100%" style="stop-color: var(--t-${tier}-lo)" />
    </linearGradient>
    <radialGradient id="${prefix}-trbg" cx="26%" cy="18%" r="88%">
      <stop offset="0%" style="stop-color: var(--t-${tier}-hi)" />
      <stop offset="54%" style="stop-color: var(--t-${tier}-mid)" />
      <stop offset="100%" style="stop-color: var(--t-${tier}-lo)" />
    </radialGradient>
    <linearGradient id="${prefix}-tsheen" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.32" />
      <stop offset="38%" stop-color="#ffffff" stop-opacity="0.05" />
      <stop offset="62%" style="stop-color: var(--t-${tier}-sheen-b)" stop-opacity="0.1" />
      <stop offset="100%" style="stop-color: var(--t-${tier}-deep)" stop-opacity="0.14" />
    </linearGradient>`;

  if (tier === 'bronze') {
    return `${baseGrads}
    <radialGradient id="${prefix}-tpatina" cx="24%" cy="18%" r="72%">
      <stop offset="0%" style="stop-color: var(--t-bronze-sheen-a)" stop-opacity="0.28" />
      <stop offset="58%" style="stop-color: var(--t-bronze-sheen-b)" stop-opacity="0.08" />
      <stop offset="100%" style="stop-color: var(--t-bronze-deep)" stop-opacity="0.16" />
    </radialGradient>
    <pattern id="${prefix}-ttex" width="14" height="14" patternUnits="userSpaceOnUse">
      <circle cx="3.5" cy="3.5" r="1.4" style="fill: var(--t-bronze-tex)" opacity="0.1" />
      <circle cx="10.5" cy="10" r="1.8" style="fill: var(--t-bronze-deep)" opacity="0.07" />
      <circle cx="9.8" cy="3.2" r="0.7" fill="#ffffff" opacity="0.16" />
      <circle cx="3.2" cy="11" r="0.6" style="fill: var(--t-bronze-sheen-a)" opacity="0.14" />
    </pattern>`;
  }

  if (tier === 'silver') {
    return `${baseGrads}
    <linearGradient id="${prefix}-tluster" x1="0%" y1="16%" x2="100%" y2="84%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.04" />
      <stop offset="28%" stop-color="#ffffff" stop-opacity="0.34" />
      <stop offset="44%" style="stop-color: var(--t-silver-sheen-b)" stop-opacity="0.14" />
      <stop offset="64%" stop-color="#ffffff" stop-opacity="0.22" />
      <stop offset="100%" style="stop-color: var(--t-silver-deep)" stop-opacity="0.12" />
    </linearGradient>
    <pattern id="${prefix}-ttex" width="18" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)">
      <line x1="0" y1="1.2" x2="18" y2="1.2" style="stroke: var(--t-silver-tex)" stroke-width="0.55" opacity="0.14" />
      <line x1="0" y1="3.4" x2="18" y2="3.4" stroke="#ffffff" stroke-width="0.45" opacity="0.2" />
    </pattern>`;
  }

  if (tier === 'gold') {
    return `${baseGrads}
    <linearGradient id="${prefix}-tbullion" x1="0%" y1="8%" x2="100%" y2="92%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.06" />
      <stop offset="26%" style="stop-color: var(--t-gold-sheen-a)" stop-opacity="0.38" />
      <stop offset="48%" style="stop-color: var(--t-gold-sheen-b)" stop-opacity="0.14" />
      <stop offset="70%" stop-color="#ffffff" stop-opacity="0.24" />
      <stop offset="100%" style="stop-color: var(--t-gold-deep)" stop-opacity="0.14" />
    </linearGradient>
    <radialGradient id="${prefix}-tcore" cx="50%" cy="38%" r="54%">
      <stop offset="0%" style="stop-color: var(--t-gold-sheen-a)" stop-opacity="0.26" />
      <stop offset="100%" style="stop-color: var(--t-gold-sheen-a)" stop-opacity="0" />
    </radialGradient>
    <pattern id="${prefix}-ttex" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(26)">
      <line x1="0" y1="4" x2="16" y2="4" style="stroke: var(--t-gold-tex)" stroke-width="0.55" opacity="0.11" />
      <line x1="8" y1="0" x2="8" y2="16" stroke="#ffffff" stroke-width="0.5" opacity="0.16" />
    </pattern>`;
  }

  return `${baseGrads}
    <radialGradient id="${prefix}-obs-aura" cx="22%" cy="18%" r="74%">
      <stop offset="0%" style="stop-color: var(--t-obsidian-sheen-a)" stop-opacity="0.26" />
      <stop offset="48%" style="stop-color: var(--t-obsidian-tex)" stop-opacity="0.12" />
      <stop offset="100%" style="stop-color: var(--t-obsidian-deep)" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="${prefix}-obs-indigo" cx="84%" cy="84%" r="68%">
      <stop offset="0%" style="stop-color: var(--t-obsidian-sheen-b)" stop-opacity="0.28" />
      <stop offset="55%" style="stop-color: var(--t-obsidian-deep)" stop-opacity="0.14" />
      <stop offset="100%" style="stop-color: var(--t-obsidian-deep)" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="${prefix}-obs-irid" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color: var(--t-obsidian-sheen-b)" stop-opacity="0" />
      <stop offset="30%" style="stop-color: var(--t-obsidian-sheen-b)" stop-opacity="0.22" />
      <stop offset="50%" style="stop-color: var(--t-obsidian-tex)" stop-opacity="0.32" />
      <stop offset="68%" style="stop-color: var(--t-obsidian-sheen-a)" stop-opacity="0.26" />
      <stop offset="100%" style="stop-color: var(--t-obsidian-sheen-a)" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="${prefix}-obs-plane-hi" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.24" />
      <stop offset="58%" style="stop-color: var(--t-obsidian-tex)" stop-opacity="0.08" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="${prefix}-obs-plane-lo" x1="100%" y1="100%" x2="0%" y2="0%">
      <stop offset="0%" style="stop-color: var(--t-obsidian-deep)" stop-opacity="0.46" />
      <stop offset="52%" style="stop-color: var(--t-obsidian-tex)" stop-opacity="0.16" />
      <stop offset="100%" style="stop-color: var(--t-obsidian-deep)" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="${prefix}-obs-vein" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color: var(--t-obsidian-deep)" stop-opacity="0.22" />
      <stop offset="48%" style="stop-color: var(--t-obsidian-sheen-b)" stop-opacity="0.14" />
      <stop offset="100%" style="stop-color: var(--t-obsidian-deep)" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="${prefix}-obs-edge" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.62" />
      <stop offset="48%" style="stop-color: var(--t-obsidian-sheen-a)" stop-opacity="0.44" />
      <stop offset="100%" style="stop-color: var(--t-obsidian-sheen-b)" stop-opacity="0.12" />
    </linearGradient>`;
}

export function renderTierTextureOverlay(
  prefix: string,
  tier: MetallicTier,
  clipId: string
): string {
  if (tier === 'obsidian') {
    return `
    <g clip-path="url(#${clipId})">
      <rect x="0" y="0" width="140" height="140" fill="url(#${prefix}-obs-aura)" />
      <rect x="0" y="0" width="140" height="140" fill="url(#${prefix}-obs-indigo)" />
      <path d="M-4,-4 L94,-4 C74,26 48,46 18,62 L-4,72 Z" fill="url(#${prefix}-obs-plane-hi)" />
      <path d="M98,-4 L144,-4 L144,44 C126,28 112,14 98,-4 Z" fill="url(#${prefix}-obs-vein)" />
      <path d="M144,44 C118,60 94,82 76,112 L58,144 L144,144 Z" fill="url(#${prefix}-obs-plane-lo)" />
      <path d="M-6,98 C24,84 54,62 82,34 C102,14 122,2 144,-4 L144,24 C120,38 96,58 72,84 C48,110 22,128 -6,142 Z" fill="url(#${prefix}-obs-irid)" />
      <path d="M-4,56 C26,44 54,24 78,-4" fill="none" stroke="url(#${prefix}-obs-edge)" stroke-width="1.1" />
      <path d="M-4,66 C28,54 58,34 86,2" fill="none" stroke="#ffffff" stroke-width="0.6" opacity="0.28" />
      <path d="M-4,77 C26,67 54,48 80,22" fill="none" style="stroke: var(--t-obsidian-deep)" stroke-width="0.6" opacity="0.24" />
      <path d="M52,144 C72,114 98,86 144,54" fill="none" stroke="url(#${prefix}-obs-edge)" stroke-width="1.05" opacity="0.78" />
      <path d="M68,144 C88,118 110,94 144,70" fill="none" style="stroke: var(--t-obsidian-sheen-a)" stroke-width="0.6" opacity="0.38" />
      <path d="M84,144 C102,124 120,106 144,88" fill="none" stroke="#ffffff" stroke-width="0.55" opacity="0.24" />
      <path d="M18,22 L19.5,26.5 L24,28 L19.5,29.5 L18,34 L16.5,29.5 L12,28 L16.5,26.5 Z" fill="#ffffff" opacity="0.52" />
      <path d="M122,18 L123,21 L126,22 L123,23 L122,26 L121,23 L118,22 L121,21 Z" style="fill: var(--t-obsidian-sheen-a)" opacity="0.58" />
      <circle cx="116" cy="96" r="1.2" fill="#ffffff" opacity="0.4" />
      <circle cx="26" cy="96" r="1" style="fill: var(--t-obsidian-sheen-b)" opacity="0.48" />
      <rect x="0" y="0" width="140" height="140" fill="url(#${prefix}-tsheen)" opacity="0.52" />
    </g>`;
  }

  if (tier === 'gold') {
    return `
    <g clip-path="url(#${clipId})">
      <rect x="0" y="0" width="140" height="140" fill="url(#${prefix}-ttex)" />
      <rect x="0" y="0" width="140" height="140" fill="url(#${prefix}-tcore)" />
      <rect x="0" y="0" width="140" height="140" fill="url(#${prefix}-tbullion)" />
      <path d="M-14,98 L98,-14 L126,-14 L14,98 Z" fill="#ffffff" opacity="0.18" />
      <path d="M36,144 L144,36 L156,36 L48,144 Z" fill="#ffffff" opacity="0.1" />
      <path d="M22,18 L23.2,21.8 L27,23 L23.2,24.2 L22,28 L20.8,24.2 L17,23 L20.8,21.8 Z" fill="#ffffff" opacity="0.48" />
      <circle cx="118" cy="24" r="1.1" fill="#ffffff" opacity="0.38" />
    </g>`;
  }

  if (tier === 'silver') {
    return `
    <g clip-path="url(#${clipId})">
      <rect x="0" y="0" width="140" height="140" fill="url(#${prefix}-ttex)" />
      <rect x="0" y="0" width="140" height="140" fill="url(#${prefix}-tluster)" />
      <path d="M-12,86 L86,-12 L110,-12 L12,86 Z" fill="#ffffff" opacity="0.22" />
      <path d="M46,144 L144,46 L156,46 L58,144 Z" fill="#ffffff" opacity="0.11" />
      <path d="M6,22 C36,8 78,6 134,14" fill="none" stroke="#ffffff" stroke-width="0.7" opacity="0.28" />
    </g>`;
  }

  return `
    <g clip-path="url(#${clipId})">
      <rect x="0" y="0" width="140" height="140" fill="url(#${prefix}-ttex)" />
      <rect x="0" y="0" width="140" height="140" fill="url(#${prefix}-tpatina)" />
      <ellipse cx="32" cy="22" rx="54" ry="26" fill="#ffffff" opacity="0.14" />
      <ellipse cx="114" cy="118" rx="48" ry="24" style="fill: var(--t-bronze-deep)" opacity="0.1" />
      <path d="M-4,44 C34,24 72,12 124,6" fill="none" stroke="#ffffff" stroke-width="0.65" opacity="0.22" />
    </g>`;
}
