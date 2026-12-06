export interface BasicArtwork {
  accent: string;
  glow: string;
  defs: (prefix: string) => string;
  markup: (prefix: string) => string;
}

function lg(id: string, x1: string, y1: string, x2: string, y2: string, c1: string, c2: string): string {
  return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient>`;
}

function rg(id: string, cx: string, cy: string, r: string, c1: string, c2: string): string {
  return `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></radialGradient>`;
}

export const basicIcons: Record<string, BasicArtwork> = {
  nightOwl: {
    accent: '#60a5fa',
    glow: '#3b82f6',
    defs: (p) =>
      lg(`${p}-m`, '15%', '10%', '85%', '90%', '#fef08a', '#f59e0b') +
      lg(`${p}-s`, '0%', '0%', '100%', '100%', '#e0f2fe', '#60a5fa'),
    markup: (p) =>
      `<path d="M44 16a22 22 0 1 0 16 37 16.5 16.5 0 1 1-16-37Z" fill="url(#${p}-m)"/>` +
      `<path d="M31 24c-4.5 5.5-5.5 13-3.5 19.5" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.65"/>` +
      `<path d="M55 19l2.4 5.8 5.8 2.4-5.8 2.4-2.4 5.8-2.4-5.8-5.8-2.4 5.8-2.4Z" fill="url(#${p}-s)"/>`,
  },
  earlyBird: {
    accent: '#fb923c',
    glow: '#f97316',
    defs: (p) =>
      lg(`${p}-sun`, '20%', '10%', '80%', '90%', '#fef08a', '#ea580c') +
      lg(`${p}-cld`, '0%', '0%', '0%', '100%', '#ffffff', '#cbd5e1'),
    markup: (p) =>
      `<circle cx="40" cy="39" r="16" fill="url(#${p}-sun)"/>` +
      `<path d="M40 13v6M21.5 21.5l4.2 4.2M58.5 21.5l-4.2 4.2M15 39h5M60 39h5" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M19 59h42a9 9 0 0 0-1.5-17.8A12.2 12.2 0 0 0 36.5 39A10 10 0 0 0 19 59Z" fill="url(#${p}-cld)" stroke="#94a3b8" stroke-opacity="0.35" stroke-width="1"/>` +
      `<path d="M27 46c3.5-2.5 8.5-2.5 12 0" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.85"/>`,
  },
  weekendWarrior: {
    accent: '#f87171',
    glow: '#ef4444',
    defs: (p) =>
      lg(`${p}-sh`, '15%', '5%', '85%', '95%', '#fb7185', '#b91c1c') +
      lg(`${p}-hi`, '0%', '0%', '100%', '100%', '#ffffff', '#fecdd3'),
    markup: (p) =>
      `<path d="M40 13l22 8.5v16c0 15-9.2 24.5-22 29.5-12.8-5-22-14.5-22-29.5v-16Z" fill="url(#${p}-sh)"/>` +
      `<path d="M40 13l22 8.5v16c0 15-9.2 24.5-22 29.5Z" fill="#0f172a" opacity="0.16"/>` +
      `<path d="M40 17.5l17.5 6.8v13c0 12-7.2 19.8-17.5 24-10.3-4.2-17.5-12-17.5-24v-13Z" fill="none" stroke="#ffffff" stroke-opacity="0.3" stroke-width="1.2"/>` +
      `<path d="M30.5 40.5l6.8 6.8L51 33.5" fill="none" stroke="url(#${p}-hi)" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  marathoner: {
    accent: '#fb923c',
    glow: '#f97316',
    defs: (p) =>
      lg(`${p}-f1`, '30%', '5%', '70%', '95%', '#fb923c', '#dc2626') +
      lg(`${p}-f2`, '40%', '15%', '60%', '95%', '#fef08a', '#f59e0b'),
    markup: (p) =>
      `<path d="M42 13c2 10.5-7 15.5-7 24.5 0 3.8 2.8 6.6 6.4 6.6 4.6 0 7.4-4.6 6.4-10.2 7.6 4.8 11.8 12 11.8 20.3A19.6 19.6 0 0 1 20.4 54.2C20.4 39.8 30.8 29.2 42 13Z" fill="url(#${p}-f1)"/>` +
      `<path d="M40.5 36.5c4.5 4.8 8 9.2 8 15.5a8.5 8.5 0 0 1-17 0c0-5.8 4-11 9-15.5Z" fill="url(#${p}-f2)"/>` +
      `<ellipse cx="38" cy="49" rx="2.2" ry="4.5" transform="rotate(-12 38 49)" fill="#ffffff" opacity="0.65"/>`,
  },
  sprinter: {
    accent: '#facc15',
    glow: '#eab308',
    defs: (p) =>
      lg(`${p}-b1`, '20%', '5%', '80%', '95%', '#fef08a', '#d97706') +
      lg(`${p}-b2`, '0%', '0%', '100%', '100%', '#fde047', '#b45309'),
    markup: (p) =>
      `<path d="M45 13L21 43h16.5L32.5 67L59 36H42.5Z" fill="url(#${p}-b1)"/>` +
      `<path d="M45 13L40 38l19-2L32.5 67l5-24H21Z" fill="url(#${p}-b2)" opacity="0.45"/>` +
      `<path d="M42 19L29 36" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity="0.72"/>`,
  },
  polyglot: {
    accent: '#2dd4bf',
    glow: '#14b8a6',
    defs: (p) =>
      lg(`${p}-l`, '0%', '0%', '100%', '100%', '#5eead4', '#0d9488') +
      lg(`${p}-m`, '0%', '0%', '100%', '100%', '#fde047', '#d97706') +
      lg(`${p}-r`, '0%', '0%', '100%', '100%', '#7dd3fc', '#0284c7'),
    markup: (p) =>
      `<path d="M27 27L14 40l13 13" fill="none" stroke="url(#${p}-l)" stroke-width="6.2" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M45 21L35 59" fill="none" stroke="url(#${p}-m)" stroke-width="6" stroke-linecap="round"/>` +
      `<path d="M53 27l13 13-13 13" fill="none" stroke="url(#${p}-r)" stroke-width="6.2" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M24 29.5l-6.5 6.5M55.5 29.5l6.5 6.5" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.6"/>`,
  },
  omniglot: {
    accent: '#38bdf8',
    glow: '#0ea5e9',
    defs: (p) =>
      rg(`${p}-sea`, '32%', '28%', '72%', '#7dd3fc', '#0369a1') +
      lg(`${p}-lnd`, '0%', '0%', '100%', '100%', '#6ee7b7', '#059669'),
    markup: (p) =>
      `<circle cx="40" cy="40" r="24" fill="url(#${p}-sea)"/>` +
      `<path d="M22 29c6.5 1 9.5 6 7.2 11.2-2 4-7 4-9.2 8.5A24 24 0 0 1 22 29Z" fill="url(#${p}-lnd)"/>` +
      `<path d="M47 19c7.5 3.8 12.8 10 14.8 18-4.5 1.8-9.8-1-11.8-5.5-2-4.5 0-8-3-12.5Z" fill="url(#${p}-lnd)"/>` +
      `<path d="M44 49c5.2-1.8 10.5 0 13.2 4.5A24 24 0 0 1 40 64c1-5.5 1-10.5 4-15Z" fill="url(#${p}-lnd)"/>` +
      `<ellipse cx="40" cy="40" rx="11.5" ry="24" fill="none" stroke="#ffffff" stroke-opacity="0.28" stroke-width="1.2"/>` +
      `<line x1="16" y1="40" x2="64" y2="40" stroke="#ffffff" stroke-opacity="0.28" stroke-width="1.2"/>` +
      `<ellipse cx="31" cy="28" rx="7" ry="3.5" transform="rotate(-30 31 28)" fill="#ffffff" opacity="0.42"/>`,
  },
  wordsmith: {
    accent: '#60a5fa',
    glow: '#3b82f6',
    defs: (p) =>
      lg(`${p}-pg`, '0%', '0%', '100%', '100%', '#f8fafc', '#cbd5e1') +
      lg(`${p}-pn`, '0%', '0%', '100%', '100%', '#7dd3fc', '#1d4ed8'),
    markup: (p) =>
      `<path d="M16 15h28l11 11v39a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4Z" fill="url(#${p}-pg)" stroke="#94a3b8" stroke-opacity="0.35" stroke-width="1"/>` +
      `<path d="M44 15v11h11Z" fill="#94a3b8" opacity="0.45"/>` +
      `<rect x="23" y="30" width="21" height="3.8" rx="1.9" fill="#64748b" opacity="0.7"/>` +
      `<rect x="23" y="39" width="18" height="3.8" rx="1.9" fill="#94a3b8" opacity="0.7"/>` +
      `<rect x="23" y="48" width="14" height="3.8" rx="1.9" fill="#94a3b8" opacity="0.7"/>` +
      `<path d="M44 43l19-20c3.5 3.5 3.5 8 0 11.5L47 50.5l-7 2.5Z" fill="url(#${p}-pn)"/>` +
      `<path d="M47 43.5l14-15" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.65"/>`,
  },
  codeDiet: {
    accent: '#4ade80',
    glow: '#22c55e',
    defs: (p) => lg(`${p}-lf`, '15%', '10%', '85%', '90%', '#86efac', '#15803d'),
    markup: (p) =>
      `<path d="M61 18C38 18 21 29.5 18 54.5L16 64l9.5-2C50.5 59 61 41.5 61 18Z" fill="url(#${p}-lf)"/>` +
      `<path d="M61 18L20 59l5.5 3C50.5 59 61 41.5 61 18Z" fill="#14532d" opacity="0.2"/>` +
      `<path d="M21 58.5C32 46.5 43 35.5 55.5 23.5" fill="none" stroke="#dcfce7" stroke-width="2.6" stroke-linecap="round" opacity="0.88"/>` +
      `<path d="M35 45l-3.5-9.5M44 36l-3-8.5M38.5 42l9.5 3M47.5 33l8 2.5" fill="none" stroke="#dcfce7" stroke-width="2" stroke-linecap="round" opacity="0.72"/>`,
  },
  mergeMaster: {
    accent: '#38bdf8',
    glow: '#0284c7',
    defs: (p) =>
      lg(`${p}-tr`, '0%', '0%', '100%', '100%', '#7dd3fc', '#0284c7') +
      rg(`${p}-a`, '30%', '25%', '75%', '#fde047', '#d97706') +
      rg(`${p}-b`, '30%', '25%', '75%', '#7dd3fc', '#0369a1') +
      rg(`${p}-c`, '30%', '25%', '75%', '#6ee7b7', '#059669'),
    markup: (p) =>
      `<path d="M26 22v36" stroke="url(#${p}-tr)" stroke-width="5.5" stroke-linecap="round"/>` +
      `<path d="M26 30c0 12 9.5 21 27 21" fill="none" stroke="url(#${p}-tr)" stroke-width="5.5" stroke-linecap="round"/>` +
      `<circle cx="26" cy="21" r="8.5" fill="url(#${p}-a)"/>` +
      `<circle cx="26" cy="21" r="3" fill="#ffffff" opacity="0.85"/>` +
      `<circle cx="26" cy="59" r="8.5" fill="url(#${p}-b)"/>` +
      `<circle cx="26" cy="59" r="3" fill="#ffffff" opacity="0.85"/>` +
      `<circle cx="54" cy="51" r="8.5" fill="url(#${p}-c)"/>` +
      `<circle cx="54" cy="51" r="3" fill="#ffffff" opacity="0.85"/>`,
  },
  hawkEye: {
    accent: '#2dd4bf',
    glow: '#14b8a6',
    defs: (p) =>
      lg(`${p}-sc`, '0%', '0%', '0%', '100%', '#ffffff', '#cbd5e1') +
      rg(`${p}-ir`, '35%', '30%', '70%', '#5eead4', '#0f766e'),
    markup: (p) =>
      `<path d="M10 40C18 25.5 28.5 19.5 40 19.5s22 6 30 20.5c-8 14.5-18.5 20.5-30 20.5S18 54.5 10 40Z" fill="url(#${p}-sc)" stroke="#0d9488" stroke-width="2.6" stroke-linejoin="round"/>` +
      `<circle cx="40" cy="40" r="13.5" fill="url(#${p}-ir)"/>` +
      `<circle cx="40" cy="40" r="6.8" fill="#0f172a"/>` +
      `<circle cx="43.5" cy="36.2" r="3" fill="#ffffff" opacity="0.92"/>` +
      `<circle cx="36.8" cy="43.2" r="1.3" fill="#ffffff" opacity="0.55"/>`,
  },
  bugHunter: {
    accent: '#fb7185',
    glow: '#e11d48',
    defs: (p) =>
      rg(`${p}-sh`, '32%', '26%', '72%', '#fda4af', '#be123c') +
      lg(`${p}-hd`, '0%', '0%', '0%', '100%', '#475569', '#0f172a'),
    markup: (p) =>
      `<path d="M22 36l-8-4M20 46h-9M23 56l-8 4M58 36l8-4M60 46h9M57 56l8 4" stroke="#64748b" stroke-width="2.8" stroke-linecap="round"/>` +
      `<path d="M35 20l-4.5-6.5M45 20l4.5-6.5" stroke="#64748b" stroke-width="2.6" stroke-linecap="round"/>` +
      `<circle cx="40" cy="24" r="9.5" fill="url(#${p}-hd)"/>` +
      `<ellipse cx="40" cy="46" rx="18.5" ry="19.5" fill="url(#${p}-sh)"/>` +
      `<line x1="40" y1="27" x2="40" y2="65" stroke="#0f172a" stroke-width="2.4" opacity="0.72"/>` +
      `<circle cx="31.5" cy="40" r="3.2" fill="#0f172a" opacity="0.82"/>` +
      `<circle cx="48.5" cy="40" r="3.2" fill="#0f172a" opacity="0.82"/>` +
      `<circle cx="33" cy="52" r="2.8" fill="#0f172a" opacity="0.82"/>` +
      `<circle cx="47" cy="52" r="2.8" fill="#0f172a" opacity="0.82"/>` +
      `<ellipse cx="30" cy="33" rx="4.2" ry="2.2" transform="rotate(-35 30 33)" fill="#ffffff" opacity="0.52"/>`,
  },
  necromancer: {
    accent: '#fbbf24',
    glow: '#d97706',
    defs: (p) =>
      lg(`${p}-cp`, '0%', '0%', '100%', '0%', '#fde68a', '#b45309') +
      lg(`${p}-gl`, '0%', '0%', '100%', '100%', '#e0f2fe', '#38bdf8') +
      lg(`${p}-sd`, '0%', '0%', '0%', '100%', '#fef08a', '#d97706'),
    markup: (p) =>
      `<path d="M26 20h28c0 10.5-7 16-14 20 7 4 14 9.5 14 20H26c0-10.5 7-16 14-20-7-4-14-9.5-14-20Z" fill="url(#${p}-gl)" fill-opacity="0.38" stroke="#7dd3fc" stroke-width="1.8"/>` +
      `<path d="M31 25h18c-1.2 5.5-4.8 8.8-9 11.2-4.2-2.4-7.8-5.7-9-11.2Z" fill="url(#${p}-sd)"/>` +
      `<path d="M29.5 58.5c2.2-6.5 6.4-9.5 10.5-9.5s8.3 3 10.5 9.5Z" fill="url(#${p}-sd)"/>` +
      `<line x1="40" y1="38" x2="40" y2="49" stroke="#fde047" stroke-width="2" stroke-dasharray="2.5 2"/>` +
      `<rect x="19" y="13" width="42" height="7" rx="3.5" fill="url(#${p}-cp)"/>` +
      `<rect x="19" y="60" width="42" height="7" rx="3.5" fill="url(#${p}-cp)"/>` +
      `<path d="M24 15.8h16" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>`,
  },
  teamPlayer: {
    accent: '#60a5fa',
    glow: '#3b82f6',
    defs: (p) =>
      lg(`${p}-l`, '0%', '0%', '100%', '100%', '#fda4af', '#e11d48') +
      lg(`${p}-r`, '0%', '0%', '100%', '100%', '#6ee7b7', '#059669') +
      lg(`${p}-c`, '0%', '0%', '100%', '100%', '#7dd3fc', '#2563eb'),
    markup: (p) =>
      `<circle cx="21" cy="31" r="8" fill="url(#${p}-l)" opacity="0.88"/>` +
      `<path d="M10 58c0-8.5 4.8-13.5 11-13.5s11 5 11 13.5Z" fill="url(#${p}-l)" opacity="0.88"/>` +
      `<circle cx="59" cy="31" r="8" fill="url(#${p}-r)" opacity="0.88"/>` +
      `<path d="M48 58c0-8.5 4.8-13.5 11-13.5s11 5 11 13.5Z" fill="url(#${p}-r)" opacity="0.88"/>` +
      `<circle cx="40" cy="27.5" r="10.2" fill="url(#${p}-c)" stroke="var(--badge-surface)" stroke-width="2"/>` +
      `<path d="M23.5 62c0-10.8 7-16.8 16.5-16.8S56.5 51.2 56.5 62Z" fill="url(#${p}-c)" stroke="var(--badge-surface)" stroke-width="2" stroke-linejoin="round"/>`,
  },
  explorer: {
    accent: '#34d399',
    glow: '#10b981',
    defs: (p) =>
      lg(`${p}-rg`, '0%', '0%', '100%', '100%', '#fcd34d', '#b45309') +
      rg(`${p}-dl`, '35%', '30%', '70%', '#ffffff', '#cbd5e1') +
      lg(`${p}-n`, '0%', '0%', '100%', '100%', '#fb7185', '#dc2626') +
      lg(`${p}-s`, '0%', '0%', '100%', '100%', '#60a5fa', '#1d4ed8'),
    markup: (p) =>
      `<circle cx="40" cy="40" r="25" fill="url(#${p}-rg)"/>` +
      `<circle cx="40" cy="40" r="19.5" fill="url(#${p}-dl)"/>` +
      `<path d="M40 23v2.5M40 54.5V57M23 40h2.5M54.5 40H57" stroke="#64748b" stroke-width="1.6" stroke-linecap="round"/>` +
      `<polygon points="40,22 46,40 34,40" fill="url(#${p}-n)"/>` +
      `<polygon points="40,58 46,40 34,40" fill="url(#${p}-s)"/>` +
      `<circle cx="40" cy="40" r="3.6" fill="url(#${p}-rg)"/>` +
      `<circle cx="39" cy="39" r="1.2" fill="#ffffff" opacity="0.85"/>`,
  },
  starMagnet: {
    accent: '#facc15',
    glow: '#eab308',
    defs: (p) =>
      lg(`${p}-s1`, '20%', '10%', '80%', '90%', '#fef08a', '#f59e0b') +
      lg(`${p}-s2`, '20%', '10%', '80%', '90%', '#fbbf24', '#b45309'),
    markup: (p) =>
      `<path d="M40 13l8.2 16.8L66.8 32.5L53.4 45.5L56.6 64L40 55.2L23.4 64L26.6 45.5L13.2 32.5L31.8 29.8Z" fill="url(#${p}-s1)"/>` +
      `<polygon points="40,13 40,41 48.2,29.8" fill="url(#${p}-s2)" opacity="0.5"/>` +
      `<polygon points="66.8,32.5 40,41 53.4,45.5" fill="url(#${p}-s2)" opacity="0.6"/>` +
      `<polygon points="56.6,64 40,41 40,55.2" fill="url(#${p}-s2)" opacity="0.65"/>` +
      `<polygon points="23.4,64 40,41 26.6,45.5" fill="url(#${p}-s2)" opacity="0.45"/>` +
      `<polygon points="13.2,32.5 40,41 31.8,29.8" fill="#ffffff" opacity="0.32"/>`,
  },
  trendSetter: {
    accent: '#f472b6',
    glow: '#ec4899',
    defs: (p) =>
      lg(`${p}-b1`, '0%', '0%', '0%', '100%', '#5eead4', '#0d9488') +
      lg(`${p}-b2`, '0%', '0%', '0%', '100%', '#7dd3fc', '#0284c7') +
      lg(`${p}-b3`, '0%', '0%', '0%', '100%', '#fde047', '#d97706') +
      lg(`${p}-ar`, '0%', '100%', '100%', '0%', '#f472b6', '#be185d'),
    markup: (p) =>
      `<rect x="15" y="45" width="12" height="19" rx="3.5" fill="url(#${p}-b1)"/>` +
      `<rect x="34" y="34" width="12" height="30" rx="3.5" fill="url(#${p}-b2)"/>` +
      `<rect x="53" y="24" width="12" height="40" rx="3.5" fill="url(#${p}-b3)"/>` +
      `<path d="M16 34l17-12l10 6l19-14" fill="none" stroke="url(#${p}-ar)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M52 14h10v10" fill="none" stroke="url(#${p}-ar)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  socialButterfly: {
    accent: '#fb7185',
    glow: '#f43f5e',
    defs: (p) =>
      lg(`${p}-w1`, '0%', '0%', '100%', '100%', '#fda4af', '#e11d48') +
      lg(`${p}-w2`, '0%', '0%', '100%', '100%', '#fed7aa', '#ea580c') +
      lg(`${p}-bd`, '0%', '0%', '0%', '100%', '#475569', '#0f172a'),
    markup: (p) =>
      `<path d="M36 24l-5-8M44 24l5-8" stroke="#64748b" stroke-width="2.2" stroke-linecap="round"/>` +
      `<path d="M37 38C31 20 14 15 11 26c-2.5 9.5 6 18 22 19Z" fill="url(#${p}-w1)"/>` +
      `<path d="M43 38c6-18 23-23 26-12c2.5 9.5-6 18-22 19Z" fill="url(#${p}-w1)"/>` +
      `<path d="M36 44c-14 0-22 7.5-17.5 15.5c4 6.5 14.5 3.5 18.5-8.5Z" fill="url(#${p}-w2)"/>` +
      `<path d="M44 44c14 0 22 7.5 17.5 15.5c-4 6.5-14.5 3.5-18.5-8.5Z" fill="url(#${p}-w2)"/>` +
      `<circle cx="22" cy="28" r="3.8" fill="#ffffff" opacity="0.48"/>` +
      `<circle cx="58" cy="28" r="3.8" fill="#ffffff" opacity="0.48"/>` +
      `<rect x="36" y="21" width="8" height="39" rx="4" fill="url(#${p}-bd)"/>`,
  },
  soloArtist: {
    accent: '#94a3b8',
    glow: '#64748b',
    defs: (p) =>
      lg(`${p}-m1`, '20%', '10%', '80%', '90%', '#94a3b8', '#334155') +
      lg(`${p}-m2`, '0%', '0%', '0%', '100%', '#ffffff', '#cbd5e1') +
      lg(`${p}-cr`, '0%', '0%', '100%', '100%', '#fef08a', '#d97706'),
    markup: (p) =>
      `<path d="M12 63L37 24l12 20l8-12l12 31Z" fill="url(#${p}-m1)"/>` +
      `<path d="M37 24l12 20l8-12l12 31H42Z" fill="#0f172a" opacity="0.22"/>` +
      `<path d="M27.5 39L37 24l9 15-4.8 3-4.2-4.2-4.2 4.2Z" fill="url(#${p}-m2)"/>` +
      `<polygon points="25,22 27,11 33.5,16.5 38.5,9.5 43.5,16.5 50,11 52,22" fill="url(#${p}-cr)"/>` +
      `<circle cx="38.5" cy="9.5" r="2" fill="#fef9c3"/>`,
  },
  archivist: {
    accent: '#f59e0b',
    glow: '#d97706',
    defs: (p) =>
      lg(`${p}-bx`, '0%', '0%', '0%', '100%', '#fbbf24', '#b45309') +
      lg(`${p}-ld`, '0%', '0%', '0%', '100%', '#fef08a', '#d97706'),
    markup: (p) =>
      `<rect x="16" y="29" width="48" height="35" rx="6" fill="url(#${p}-bx)"/>` +
      `<rect x="16" y="29" width="48" height="4.5" fill="#78350f" opacity="0.22"/>` +
      `<rect x="12" y="17" width="56" height="13.5" rx="4.5" fill="url(#${p}-ld)"/>` +
      `<path d="M18 21h28" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.65"/>` +
      `<rect x="27" y="40" width="26" height="12" rx="4" fill="#ffffff" opacity="0.92"/>` +
      `<rect x="33" y="44.5" width="14" height="3" rx="1.5" fill="#92400e" opacity="0.72"/>`,
  },
  githubVeteran: {
    accent: '#f59e0b',
    glow: '#d97706',
    defs: (p) =>
      lg(`${p}-rb`, '0%', '0%', '0%', '100%', '#fb7185', '#9f1239') +
      lg(`${p}-md`, '15%', '10%', '85%', '90%', '#fef08a', '#b45309'),
    markup: (p) =>
      `<path d="M26 44l-6 22 10-4.5 7 6.5 6-21ZM54 44l6 22-10-4.5-7 6.5-6-21Z" fill="url(#${p}-rb)"/>` +
      `<circle cx="40" cy="33" r="21" fill="url(#${p}-md)"/>` +
      `<circle cx="40" cy="33" r="15" fill="#d97706" opacity="0.45"/>` +
      `<polygon points="40,21 43.2,28.2 51,29 45.2,34.2 46.8,42 40,38 33.2,42 34.8,34.2 29,29 36.8,28.2" fill="#fffbeb"/>`,
  },
  prolificBuilder: {
    accent: '#10b981',
    glow: '#059669',
    defs: (p) =>
      lg(`${p}-b1`, '0%', '0%', '0%', '100%', '#fde047', '#d97706') +
      lg(`${p}-b2`, '0%', '0%', '0%', '100%', '#60a5fa', '#1d4ed8') +
      lg(`${p}-b3`, '0%', '0%', '0%', '100%', '#6ee7b7', '#047857'),
    markup: (p) =>
      `<rect x="13" y="42" width="25" height="22" rx="4.5" fill="url(#${p}-b1)"/>` +
      `<rect x="42" y="42" width="25" height="22" rx="4.5" fill="url(#${p}-b2)"/>` +
      `<rect x="27.5" y="16" width="25" height="22" rx="4.5" fill="url(#${p}-b3)"/>` +
      `<path d="M32 21h14M18 47h12M47 47h12" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.65"/>`,
  },
  forkMagnet: {
    accent: '#ef4444',
    glow: '#dc2626',
    defs: (p) =>
      lg(`${p}-mg`, '0%', '0%', '0%', '100%', '#fb7185', '#b91c1c') +
      lg(`${p}-nd`, '0%', '0%', '100%', '100%', '#67e8f9', '#0284c7'),
    markup: (p) =>
      `<path d="M15 24h12v18a13 13 0 0 0 26 0V24h12v18a25 25 0 0 1-50 0Z" fill="url(#${p}-mg)"/>` +
      `<rect x="15" y="15" width="12" height="10" rx="2" fill="#cbd5e1"/>` +
      `<rect x="53" y="15" width="12" height="10" rx="2" fill="#cbd5e1"/>` +
      `<circle cx="40" cy="23" r="6.8" fill="url(#${p}-nd)"/>`,
  },
  stargazer: {
    accent: '#6366f1',
    glow: '#4f46e5',
    defs: (p) =>
      lg(`${p}-tb`, '0%', '0%', '0%', '100%', '#a5b4fc', '#312e81') +
      lg(`${p}-br`, '0%', '0%', '0%', '100%', '#fef08a', '#b45309') +
      lg(`${p}-lg`, '0%', '0%', '100%', '100%', '#fde68a', '#92400e'),
    markup: (p) =>
      `<path d="M32 48V65" stroke="#78350f" stroke-width="3.4" stroke-linecap="round"/>` +
      `<path d="M31 48L20 67M33 48L44 67" stroke="url(#${p}-lg)" stroke-width="4.2" stroke-linecap="round"/>` +
      `<circle cx="32" cy="48" r="4" fill="url(#${p}-lg)"/>` +
      `<g transform="translate(32,46) rotate(-38)">` +
      `<rect x="-20" y="-3.2" width="9.5" height="6.4" rx="1.5" fill="url(#${p}-br)"/>` +
      `<rect x="-22.2" y="-4.1" width="3.8" height="8.2" rx="1.6" fill="#312e81"/>` +
      `<path d="M-12-5.2L9.2-7.1V7.1L-12 5.2Z" fill="url(#${p}-tb)"/>` +
      `<rect x="-2.6" y="-6.8" width="5" height="13.6" rx="1.6" fill="url(#${p}-br)"/>` +
      `<path d="M8.6-7.6L20.4-9V9L8.6 7.6Z" fill="url(#${p}-br)"/>` +
      `<ellipse cx="20.4" cy="0" rx="2.3" ry="8.3" fill="#38bdf8" stroke="#fde68a" stroke-width="1"/>` +
      `<path d="M-9.5-3.4L7.2-5M10.4-5.7L18.2-6.7" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.6"/>` +
      `</g>` +
      `<polygon points="64.5,9 67,14.5 73,15.1 68.5,19.2 69.8,25.2 64.5,22 59.2,25.2 60.5,19.2 56,15.1 62,14.5" fill="#fde047"/>` +
      `<circle cx="48.5" cy="12.5" r="1.6" fill="#fef08a" opacity="0.85"/>`,
  },
  stackSpecialist: {
    accent: '#0ea5e9',
    glow: '#0284c7',
    defs: (p) =>
      lg(`${p}-dm`, '15%', '10%', '85%', '90%', '#7dd3fc', '#1d4ed8') +
      lg(`${p}-f1`, '0%', '0%', '0%', '100%', '#e0f2fe', '#38bdf8'),
    markup: (p) =>
      `<polygon points="24,18 56,18 68,35 40,66 12,35" fill="url(#${p}-dm)"/>` +
      `<polygon points="24,18 56,18 48,35 32,35" fill="url(#${p}-f1)"/>` +
      `<path d="M12 35h56M32 35L40 66M48 35L40 66" stroke="#ffffff" stroke-opacity="0.45" stroke-width="1.6"/>`,
  },
  liveShipper: {
    accent: '#10b981',
    glow: '#059669',
    defs: (p) =>
      lg(`${p}-br`, '0%', '0%', '100%', '0%', '#34d399', '#059669') +
      lg(`${p}-bd`, '0%', '0%', '0%', '100%', '#ffffff', '#e2e8f0'),
    markup: (p) =>
      `<rect x="12" y="18" width="56" height="44" rx="8" fill="url(#${p}-bd)"/>` +
      `<path d="M12 26a8 8 0 0 1 8-8h40a8 8 0 0 1 8 8v5H12Z" fill="url(#${p}-br)"/>` +
      `<circle cx="21" cy="24.5" r="2.2" fill="#fef08a"/><circle cx="28" cy="24.5" r="2.2" fill="#ffffff" opacity="0.8"/>` +
      `<circle cx="32" cy="46" r="7.5" fill="#22c55e"/>` +
      `<path d="M45 42h14M45 49h10" stroke="#0f766e" stroke-width="3.8" stroke-linecap="round"/>`,
  },
  openSourceCitizen: {
    accent: '#22c55e',
    glow: '#16a34a',
    defs: (p) =>
      rg(`${p}-sl`, '35%', '30%', '72%', '#86efac', '#15803d'),
    markup: (p) =>
      `<path d="M40 12l6.5 4.8 8-.8 3.2 7.4 7.4 3.2-.8 8L69 41l-4.8 6.5.8 8-7.4 3.2-3.2 7.4-8-.8L40 70l-6.5-4.8-8 .8-3.2-7.4-7.4-3.2.8-8L11 41l4.8-6.5-.8-8 7.4-3.2 3.2-7.4 8 .8Z" fill="url(#${p}-sl)"/>` +
      `<circle cx="40" cy="41" r="16" fill="#4ade80" opacity="0.45"/>` +
      `<path d="M31 41.5l6.5 6.5L50.5 34" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  longTermMaintainer: {
    accent: '#f59e0b',
    glow: '#d97706',
    defs: (p) =>
      lg(`${p}-cs`, '15%', '10%', '85%', '90%', '#fef08a', '#b45309'),
    markup: (p) =>
      `<rect x="34" y="12" width="12" height="9" rx="3" fill="url(#${p}-cs)"/>` +
      `<circle cx="40" cy="44" r="22" fill="url(#${p}-cs)"/>` +
      `<circle cx="40" cy="44" r="16" fill="#fffbeb"/>` +
      `<path d="M40 44V32M40 44l9 5" fill="none" stroke="#0f172a" stroke-width="3.6" stroke-linecap="round"/>` +
      `<circle cx="40" cy="44" r="2.6" fill="#d97706"/>`,
  },
  activeFleet: {
    accent: '#0ea5e9',
    glow: '#0284c7',
    defs: (p) =>
      lg(`${p}-p1`, '10%', '10%', '90%', '90%', '#7dd3fc', '#1d4ed8'),
    markup: (p) =>
      `<polygon points="14,44 66,18 48,62 36,48" fill="url(#${p}-p1)"/>` +
      `<polygon points="36,48 66,18 45,55" fill="#1e3a8a" opacity="0.35"/>` +
      `<polygon points="16,24 36,16 29,29" fill="#fb923c"/>`,
  },
  topicTagger: {
    accent: '#8b5cf6',
    glow: '#6d28d9',
    defs: (p) =>
      lg(`${p}-tg`, '10%', '10%', '90%', '90%', '#c4b5fd', '#5b21b6'),
    markup: (p) =>
      `<path d="M16 39L39 16h24v24L40 63a6 6 0 0 1-8.5 0L16 47.5a6 6 0 0 1 0-8.5Z" fill="url(#${p}-tg)"/>` +
      `<circle cx="52" cy="27" r="4.5" fill="#fef08a"/>` +
      `<path d="M31 39h14M28 47h14M36 33l-4 19M43 33l-4 19" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round"/>`,
  },
};
