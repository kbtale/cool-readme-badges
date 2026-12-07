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
    hi: '#fef5ea',
    mid: '#efd0ad',
    lo: '#d39b66',
    border: '#ad6329',
    text: '#351a07',
    tex: '#964b17',
    deep: '#6e300a',
    sheenA: '#fffaf3',
    sheenB: '#dd8e47',
  },
  silver: {
    hi: '#fdfeff',
    mid: '#dfe8f3',
    lo: '#b8c8dd',
    border: '#687d99',
    text: '#0b1728',
    tex: '#475c78',
    deep: '#2c3a4f',
    sheenA: '#ffffff',
    sheenB: '#8ca0ba',
  },
  gold: {
    hi: '#fffee6',
    mid: '#f8dc7c',
    lo: '#dcaa2e',
    border: '#b07b08',
    text: '#321e02',
    tex: '#8f5c04',
    deep: '#66380a',
    sheenA: '#fffff2',
    sheenB: '#eb9608',
  },
  obsidian: {
    hi: '#e7dff5',
    mid: '#bfa7e6',
    lo: '#9575d4',
    border: '#551eb0',
    text: '#13042a',
    tex: '#481b91',
    deep: '#200547',
    sheenA: '#be26d3',
    sheenB: '#4742e6',
  },
};

export const TIER_MATERIALS_DARK: TierMaterialSet = {
  bronze: {
    hi: '#61371e',
    mid: '#381e0f',
    lo: '#1b0d06',
    border: '#d48648',
    text: '#fef4e8',
    tex: '#f0ab72',
    deep: '#0e0602',
    sheenA: '#f8cca1',
    sheenB: '#bd6828',
  },
  silver: {
    hi: '#4a5970',
    mid: '#293447',
    lo: '#131924',
    border: '#a5b9d4',
    text: '#f8fafc',
    tex: '#dde7f5',
    deep: '#090d14',
    sheenA: '#f8fafc',
    sheenB: '#7a91b3',
  },
  gold: {
    hi: '#6b4e14',
    mid: '#3f2d08',
    lo: '#1f1503',
    border: '#f2bf1c',
    text: '#fefbe6',
    tex: '#fde047',
    deep: '#100901',
    sheenA: '#fef3a0',
    sheenB: '#d97706',
  },
  obsidian: {
    hi: '#3f1978',
    mid: '#190836',
    lo: '#090316',
    border: '#a855f7',
    text: '#f6f3ff',
    tex: '#c084fc',
    deep: '#04010a',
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
      <stop offset="50%" style="stop-color: var(--t-${tier}-mid)" />
      <stop offset="100%" style="stop-color: var(--t-${tier}-lo)" />
    </linearGradient>
    <radialGradient id="${prefix}-trbg" cx="24%" cy="16%" r="90%">
      <stop offset="0%" style="stop-color: var(--t-${tier}-hi)" />
      <stop offset="52%" style="stop-color: var(--t-${tier}-mid)" />
      <stop offset="100%" style="stop-color: var(--t-${tier}-lo)" />
    </radialGradient>
    <linearGradient id="${prefix}-tsheen" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.3" />
      <stop offset="36%" stop-color="#ffffff" stop-opacity="0.04" />
      <stop offset="64%" style="stop-color: var(--t-${tier}-sheen-b)" stop-opacity="0.1" />
      <stop offset="100%" style="stop-color: var(--t-${tier}-deep)" stop-opacity="0.18" />
    </linearGradient>`;

  switch (tier) {
    case 'bronze':
      return `${baseGrads}
    <linearGradient id="${prefix}-tforge" x1="0%" y1="12%" x2="100%" y2="88%">
      <stop offset="0%" style="stop-color: var(--t-bronze-sheen-a)" stop-opacity="0.28" />
      <stop offset="34%" style="stop-color: var(--t-bronze-sheen-b)" stop-opacity="0.08" />
      <stop offset="52%" style="stop-color: var(--t-bronze-deep)" stop-opacity="0.12" />
      <stop offset="76%" style="stop-color: var(--t-bronze-sheen-a)" stop-opacity="0.18" />
      <stop offset="100%" style="stop-color: var(--t-bronze-deep)" stop-opacity="0.22" />
    </linearGradient>
    <radialGradient id="${prefix}-tpatina" cx="22%" cy="18%" r="76%">
      <stop offset="0%" style="stop-color: var(--t-bronze-sheen-a)" stop-opacity="0.3" />
      <stop offset="56%" style="stop-color: var(--t-bronze-sheen-b)" stop-opacity="0.06" />
      <stop offset="100%" style="stop-color: var(--t-bronze-deep)" stop-opacity="0.18" />
    </radialGradient>
    <pattern id="${prefix}-ttex" width="22" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
      <path d="M0 3 Q11 1.5 22 3" fill="none" style="stroke: var(--t-bronze-tex)" stroke-width="0.6" opacity="0.13" />
      <path d="M0 7.5 Q11 9 22 7.5" fill="none" stroke="#ffffff" stroke-width="0.45" opacity="0.16" />
    </pattern>`;
    case 'silver':
      return `${baseGrads}
    <linearGradient id="${prefix}-tluster" x1="0%" y1="14%" x2="100%" y2="86%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.06" />
      <stop offset="24%" stop-color="#ffffff" stop-opacity="0.38" />
      <stop offset="42%" style="stop-color: var(--t-silver-deep)" stop-opacity="0.14" />
      <stop offset="62%" stop-color="#ffffff" stop-opacity="0.28" />
      <stop offset="82%" style="stop-color: var(--t-silver-sheen-b)" stop-opacity="0.1" />
      <stop offset="100%" style="stop-color: var(--t-silver-deep)" stop-opacity="0.16" />
    </linearGradient>
    <pattern id="${prefix}-ttex" width="20" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-14)">
      <line x1="0" y1="1" x2="20" y2="1" style="stroke: var(--t-silver-tex)" stroke-width="0.5" opacity="0.14" />
      <line x1="0" y1="2.8" x2="20" y2="2.8" stroke="#ffffff" stroke-width="0.45" opacity="0.22" />
    </pattern>`;
    case 'gold':
      return `${baseGrads}
    <linearGradient id="${prefix}-tbullion" x1="0%" y1="6%" x2="100%" y2="94%">
      <stop offset="0%" style="stop-color: var(--t-gold-sheen-a)" stop-opacity="0.1" />
      <stop offset="22%" style="stop-color: var(--t-gold-sheen-a)" stop-opacity="0.42" />
      <stop offset="40%" style="stop-color: var(--t-gold-deep)" stop-opacity="0.13" />
      <stop offset="60%" stop-color="#ffffff" stop-opacity="0.3" />
      <stop offset="80%" style="stop-color: var(--t-gold-sheen-b)" stop-opacity="0.12" />
      <stop offset="100%" style="stop-color: var(--t-gold-deep)" stop-opacity="0.18" />
    </linearGradient>
    <radialGradient id="${prefix}-tcore" cx="46%" cy="32%" r="58%">
      <stop offset="0%" style="stop-color: var(--t-gold-sheen-a)" stop-opacity="0.3" />
      <stop offset="100%" style="stop-color: var(--t-gold-sheen-a)" stop-opacity="0" />
    </radialGradient>
    <pattern id="${prefix}-ttex" width="16" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(24)">
      <line x1="0" y1="1.8" x2="16" y2="1.8" style="stroke: var(--t-gold-tex)" stroke-width="0.5" opacity="0.12" />
      <line x1="0" y1="4.4" x2="16" y2="4.4" stroke="#ffffff" stroke-width="0.45" opacity="0.18" />
    </pattern>`;
    case 'obsidian':
      return `${baseGrads}
    <radialGradient id="${prefix}-obs-aura" cx="20%" cy="16%" r="76%">
      <stop offset="0%" style="stop-color: var(--t-obsidian-sheen-a)" stop-opacity="0.26" />
      <stop offset="46%" style="stop-color: var(--t-obsidian-tex)" stop-opacity="0.14" />
      <stop offset="100%" style="stop-color: var(--t-obsidian-deep)" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="${prefix}-obs-indigo" cx="84%" cy="86%" r="72%">
      <stop offset="0%" style="stop-color: var(--t-obsidian-sheen-b)" stop-opacity="0.32" />
      <stop offset="52%" style="stop-color: var(--t-obsidian-deep)" stop-opacity="0.18" />
      <stop offset="100%" style="stop-color: var(--t-obsidian-deep)" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="${prefix}-obs-irid" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color: var(--t-obsidian-sheen-b)" stop-opacity="0" />
      <stop offset="26%" style="stop-color: var(--t-obsidian-sheen-b)" stop-opacity="0.24" />
      <stop offset="48%" style="stop-color: var(--t-obsidian-tex)" stop-opacity="0.36" />
      <stop offset="68%" style="stop-color: var(--t-obsidian-sheen-a)" stop-opacity="0.3" />
      <stop offset="100%" style="stop-color: var(--t-obsidian-sheen-a)" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="${prefix}-obs-plane-hi" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.28" />
      <stop offset="52%" style="stop-color: var(--t-obsidian-tex)" stop-opacity="0.1" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="${prefix}-obs-plane-lo" x1="100%" y1="100%" x2="0%" y2="0%">
      <stop offset="0%" style="stop-color: var(--t-obsidian-deep)" stop-opacity="0.54" />
      <stop offset="50%" style="stop-color: var(--t-obsidian-tex)" stop-opacity="0.18" />
      <stop offset="100%" style="stop-color: var(--t-obsidian-deep)" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="${prefix}-obs-vein" x1="100%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color: var(--t-obsidian-deep)" stop-opacity="0.34" />
      <stop offset="54%" style="stop-color: var(--t-obsidian-sheen-b)" stop-opacity="0.16" />
      <stop offset="100%" style="stop-color: var(--t-obsidian-deep)" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="${prefix}-obs-edge" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.68" />
      <stop offset="48%" style="stop-color: var(--t-obsidian-sheen-a)" stop-opacity="0.46" />
      <stop offset="100%" style="stop-color: var(--t-obsidian-sheen-b)" stop-opacity="0.1" />
    </linearGradient>
    <linearGradient id="${prefix}-obs-rim" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.42" />
      <stop offset="55%" style="stop-color: var(--t-obsidian-sheen-a)" stop-opacity="0.24" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
    </linearGradient>`;
  }
}

export function renderTierTextureOverlay(
  prefix: string,
  tier: MetallicTier,
  clipId: string
): string {
  switch (tier) {
    case 'obsidian':
      return `
    <g clip-path="url(#${clipId})">
      <rect x="0" y="0" width="140" height="140" fill="url(#${prefix}-obs-aura)" />
      <rect x="0" y="0" width="140" height="140" fill="url(#${prefix}-obs-indigo)" />
      <path d="M-4,-4 L96,-4 C76,26 48,48 16,64 L-4,74 Z" fill="url(#${prefix}-obs-plane-hi)" />
      <path d="M92,-4 L144,-4 L144,48 C124,32 108,16 92,-4 Z" fill="url(#${prefix}-obs-vein)" />
      <path d="M144,42 C116,58 92,82 74,114 L54,144 L144,144 Z" fill="url(#${prefix}-obs-plane-lo)" />
      <path d="M-6,102 C24,86 56,64 84,34 C104,14 122,2 144,-4 L144,28 C120,42 96,62 72,88 C48,112 22,130 -6,144 Z" fill="url(#${prefix}-obs-irid)" />
      <path d="M-4,54 C26,42 54,22 76,-4" fill="none" style="stroke: var(--t-obsidian-deep)" stroke-width="1.8" opacity="0.34" />
      <path d="M-4,56 C26,44 54,24 78,-4" fill="none" stroke="url(#${prefix}-obs-edge)" stroke-width="1.15" />
      <path d="M-4,66 C28,54 58,34 86,2" fill="none" style="stroke: var(--t-obsidian-deep)" stroke-width="1.1" opacity="0.22" />
      <path d="M-4,67.5 C28,55.5 58,35.5 87.5,3.5" fill="none" stroke="#ffffff" stroke-width="0.6" opacity="0.3" />
      <path d="M-4,79 C26,68 54,50 82,22" fill="none" style="stroke: var(--t-obsidian-tex)" stroke-width="0.55" opacity="0.26" />
      <path d="M50,144 C70,112 96,84 144,52" fill="none" style="stroke: var(--t-obsidian-deep)" stroke-width="2" opacity="0.38" />
      <path d="M52,144 C72,114 98,86 144,54" fill="none" stroke="url(#${prefix}-obs-edge)" stroke-width="1.1" opacity="0.82" />
      <path d="M67,144 C87,118 110,94 144,69" fill="none" style="stroke: var(--t-obsidian-deep)" stroke-width="1.1" opacity="0.24" />
      <path d="M68.5,144 C88.5,118.5 111.5,95 144,70.5" fill="none" style="stroke: var(--t-obsidian-sheen-a)" stroke-width="0.65" opacity="0.42" />
      <path d="M84,144 C102,124 120,106 144,88" fill="none" stroke="#ffffff" stroke-width="0.55" opacity="0.24" />
      <path d="M12,3.5 L94,3.5" fill="none" stroke="url(#${prefix}-obs-rim)" stroke-width="1.2" />
      <rect x="0" y="0" width="140" height="140" fill="url(#${prefix}-tsheen)" opacity="0.46" />
    </g>`;
    case 'gold':
      return `
    <g clip-path="url(#${clipId})">
      <rect x="0" y="0" width="140" height="140" fill="url(#${prefix}-ttex)" />
      <rect x="0" y="0" width="140" height="140" fill="url(#${prefix}-tcore)" />
      <rect x="0" y="0" width="140" height="140" fill="url(#${prefix}-tbullion)" />
      <path d="M-16,96 L96,-16 L124,-16 L12,96 Z" fill="#ffffff" opacity="0.2" />
      <path d="M36,144 L144,36 L156,36 L48,144 Z" fill="#ffffff" opacity="0.11" />
      <path d="M10,4 C44,1.5 84,1.5 126,5" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.34" />
    </g>`;
    case 'silver':
      return `
    <g clip-path="url(#${clipId})">
      <rect x="0" y="0" width="140" height="140" fill="url(#${prefix}-ttex)" />
      <rect x="0" y="0" width="140" height="140" fill="url(#${prefix}-tluster)" />
      <path d="M-14,84 L84,-14 L108,-14 L10,84 Z" fill="#ffffff" opacity="0.24" />
      <path d="M46,144 L144,46 L156,46 L58,144 Z" fill="#ffffff" opacity="0.12" />
      <path d="M8,16 C40,6 82,4 132,12" fill="none" stroke="#ffffff" stroke-width="0.8" opacity="0.32" />
    </g>`;
    case 'bronze':
      return `
    <g clip-path="url(#${clipId})">
      <rect x="0" y="0" width="140" height="140" fill="url(#${prefix}-ttex)" />
      <rect x="0" y="0" width="140" height="140" fill="url(#${prefix}-tpatina)" />
      <rect x="0" y="0" width="140" height="140" fill="url(#${prefix}-tforge)" />
      <path d="M-4,40 C34,20 74,10 128,4" fill="none" stroke="#ffffff" stroke-width="0.85" opacity="0.28" />
      <path d="M14,136 C56,126 98,112 142,92" fill="none" style="stroke: var(--t-bronze-deep)" stroke-width="1.1" opacity="0.2" />
    </g>`;
  }
}

export function renderMaterialSwatchSvg(tier: BadgeTier, mode: 'light' | 'dark'): string {
  const scopeClass = `sw-${tier}-${mode}`;
  const prefix = `sw-${tier}-${mode}`;

  if (tier === 'base') {
    const bg = mode === 'dark' ? '#252d3e' : '#f2ede4';
    const hi = mode === 'dark' ? '#364159' : '#ffffff';
    const lo = mode === 'dark' ? '#161b26' : '#ddd6c7';
    const border = mode === 'dark' ? '#3e4a61' : '#d8d1c4';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140" width="140" height="140" aria-hidden="true">
      <defs>
        <radialGradient id="${prefix}-base" cx="28%" cy="20%" r="86%">
          <stop offset="0%" stop-color="${hi}" />
          <stop offset="56%" stop-color="${bg}" />
          <stop offset="100%" stop-color="${lo}" />
        </radialGradient>
      </defs>
      <rect x="2" y="2" width="136" height="136" rx="28" fill="url(#${prefix}-base)" stroke="${border}" stroke-width="3" />
      <path d="M16,12 C48,4 92,4 124,12" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.34" />
    </svg>`;
  }

  const vars = buildTierMaterialVars(mode === 'light' ? TIER_MATERIALS_LIGHT : TIER_MATERIALS_DARK);
  return `<svg xmlns="http://www.w3.org/2000/svg" class="${scopeClass}" viewBox="0 0 140 140" width="140" height="140" aria-hidden="true">
    <style>.${scopeClass} {${vars}}</style>
    <defs>
      <clipPath id="${prefix}-clip">
        <rect x="2" y="2" width="136" height="136" rx="28" />
      </clipPath>
      ${renderTierMaterialDefs(prefix, tier)}
    </defs>
    <rect x="2" y="2" width="136" height="136" rx="28" fill="url(#${prefix}-trbg)" />
    ${renderTierTextureOverlay(prefix, tier, `${prefix}-clip`)}
    <rect x="2.5" y="2.5" width="135" height="135" rx="27.5" fill="none" style="stroke: var(--t-${tier}-border)" stroke-width="3.2" opacity="0.82" />
  </svg>`;
}
