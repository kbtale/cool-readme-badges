export interface CharacterArtwork {
  bgStops: [string, string, string];
  rimColor: string;
  defs: (prefix: string) => string;
  markup: (prefix: string) => string;
}

function sg(id: string, hi: string, mid: string, lo: string): string {
  return `<radialGradient id="${id}" cx="35%" cy="26%" r="74%"><stop offset="0%" stop-color="${hi}"/><stop offset="56%" stop-color="${mid}"/><stop offset="100%" stop-color="${lo}"/></radialGradient>`;
}

function lg(id: string, hi: string, mid: string, lo: string): string {
  return `<linearGradient id="${id}" x1="16%" y1="8%" x2="84%" y2="92%"><stop offset="0%" stop-color="${hi}"/><stop offset="52%" stop-color="${mid}"/><stop offset="100%" stop-color="${lo}"/></linearGradient>`;
}

export const characterArtworks: Record<string, CharacterArtwork> = {
  nightOwl: {
    bgStops: ['#1e1b4b', '#3730a3', '#6366f1'],
    rimColor: '#c7d2fe',
    defs: (p) =>
      sg(`${p}-b`, '#b45309', '#78350f', '#451a03') +
      sg(`${p}-f`, '#fffbeb', '#fde68a', '#d97706') +
      lg(`${p}-w`, '#92400e', '#78350f', '#3b1506'),
    markup: (p) =>
      `<path d="M59 12a9 9 0 1 0 6.5 14.5 6.8 6.8 0 1 1-6.5-14.5Z" fill="#fef08a"/>` +
      `<path d="M17 49c0-11 6-19 13-22l-4 32c-6-1-9-5-9-10Z" fill="url(#${p}-w)"/>` +
      `<path d="M63 49c0-11-6-19-13-22l4 32c6-1 9-5 9-10Z" fill="url(#${p}-w)"/>` +
      `<ellipse cx="40" cy="49" rx="18" ry="18.5" fill="url(#${p}-b)"/>` +
      `<ellipse cx="40" cy="54" rx="11.5" ry="12" fill="#fef3c7" opacity="0.94"/>` +
      `<path d="M34.5 52c1.5 1.8 3.5 1.8 5 0M40.5 52c1.5 1.8 3.5 1.8 5 0M37.5 57.5c1.5 1.8 3.5 1.8 5 0" fill="none" stroke="#b45309" stroke-width="1.5" stroke-linecap="round"/>` +
      `<path d="M23 26l-4-11 12 6ZM57 26l4-11-12 6Z" fill="url(#${p}-b)"/>` +
      `<ellipse cx="40" cy="31" rx="18.5" ry="14.5" fill="url(#${p}-b)"/>` +
      `<path d="M25 30.5c0-6.8 6.8-10.5 15-6.2c8.2-4.3 15-.6 15 6.2c0 7.2-6.2 12.2-15 13.8C31.2 42.7 25 37.7 25 30.5Z" fill="url(#${p}-f)"/>` +
      `<circle cx="33" cy="31.5" r="5" fill="#1e1b4b"/><circle cx="47" cy="31.5" r="5" fill="#1e1b4b"/>` +
      `<circle cx="34.5" cy="29.8" r="1.8" fill="#ffffff"/><circle cx="48.5" cy="29.8" r="1.8" fill="#ffffff"/>` +
      `<circle cx="31.6" cy="33.2" r="0.8" fill="#ffffff" opacity="0.7"/><circle cx="45.6" cy="33.2" r="0.8" fill="#ffffff" opacity="0.7"/>` +
      `<polygon points="37,35.5 43,35.5 40,41" fill="#f59e0b"/>` +
      `<rect x="52" y="50" width="12" height="11" rx="3" fill="#f8fafc"/>` +
      `<path d="M64 53c3.5 0 3.5 5.5 0 5.5" fill="none" stroke="#f8fafc" stroke-width="2.2"/>` +
      `<path d="M55 46c1-2.5 3-2.5 2-5M59 46c1-2.5 3-2.5 2-5" fill="none" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" opacity="0.7"/>`,
  },
  earlyBird: {
    bgStops: ['#fef08a', '#fb923c', '#ea580c'],
    rimColor: '#fef08a',
    defs: (p) =>
      sg(`${p}-b`, '#fffbeb', '#fde047', '#d97706') +
      lg(`${p}-c`, '#fda4af', '#ef4444', '#991b1b') +
      sg(`${p}-w`, '#ffffff', '#fef3c7', '#f59e0b'),
    markup: (p) =>
      `<path d="M40 7v6.5M17 16l4.8 4.8M63 16l-4.8 4.8" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity="0.82"/>` +
      `<path d="M21 55c-8-4-11-14-6-22 4.5 4.5 8.5 6.5 13 7.5Z" fill="url(#${p}-c)"/>` +
      `<path d="M31 22c-1-6.5 4.5-8.5 6.5-4 1.5-6.5 6.5-7.5 8.5-2 3.5-4 7.5-1 4.5 5.5Z" fill="url(#${p}-c)"/>` +
      `<ellipse cx="42" cy="49" rx="19" ry="15.5" fill="url(#${p}-b)"/>` +
      `<circle cx="44" cy="31.5" r="14" fill="url(#${p}-b)"/>` +
      `<path d="M28 45c4.5-6.5 15-7.5 20.5-1c-3.5 8.5-13 11.5-20.5 7.5Z" fill="url(#${p}-w)"/>` +
      `<path d="M56 29.5l12 3.8-11 4.8Z" fill="#f97316"/>` +
      `<path d="M56 34.5l9 2.6-8 3.2Z" fill="#c2410c"/>` +
      `<ellipse cx="52.5" cy="40.5" rx="3.4" ry="4.8" fill="url(#${p}-c)"/>` +
      `<path d="M41.5 29c2.2-3 5.4-3 7.4 0" fill="none" stroke="#451a03" stroke-width="2.7" stroke-linecap="round"/>` +
      `<ellipse cx="47.5" cy="34.5" rx="3.4" ry="2" fill="#fb7185" opacity="0.65"/>`,
  },
  weekendWarrior: {
    bgStops: ['#fed7aa', '#f87171', '#b91c1c'],
    rimColor: '#fde68a',
    defs: (p) =>
      sg(`${p}-br`, '#b45309', '#78350f', '#451a03') +
      sg(`${p}-st`, '#f8fafc', '#94a3b8', '#334155') +
      lg(`${p}-sh`, '#fef08a', '#f59e0b', '#b45309'),
    markup: (p) =>
      `<circle cx="24" cy="23" r="7" fill="url(#${p}-br)"/><circle cx="56" cy="23" r="7" fill="url(#${p}-br)"/>` +
      `<circle cx="24" cy="23" r="3.4" fill="#fde68a"/><circle cx="56" cy="23" r="3.4" fill="#fde68a"/>` +
      `<path d="M19 65c0-14 9-22 21-22s21 8 21 22Z" fill="url(#${p}-st)"/>` +
      `<circle cx="40" cy="36" r="17.5" fill="url(#${p}-br)"/>` +
      `<path d="M22 34c1.5-12 8.5-18.5 18-18.5s16.5 6.5 18 18.5c-5.5-3.2-11.5-4.8-18-4.8S27.5 30.8 22 34Z" fill="url(#${p}-st)"/>` +
      `<path d="M35 16c2.5-7 7.5-7 10 0Z" fill="#ef4444"/>` +
      `<ellipse cx="40" cy="42.5" rx="9" ry="6.5" fill="#fef3c7"/>` +
      `<ellipse cx="40" cy="39.5" rx="3.6" ry="2.4" fill="#1e293b"/>` +
      `<path d="M35.5 44.5c2.2 2.4 6.8 2.4 9 0" fill="none" stroke="#451a03" stroke-width="2.1" stroke-linecap="round"/>` +
      `<circle cx="32.5" cy="34.8" r="2.7" fill="#0f172a"/><circle cx="47.5" cy="34.8" r="2.7" fill="#0f172a"/>` +
      `<circle cx="33.4" cy="33.8" r="1" fill="#ffffff"/><circle cx="48.4" cy="33.8" r="1" fill="#ffffff"/>` +
      `<ellipse cx="27.5" cy="39.5" rx="2.6" ry="1.6" fill="#fb7185" opacity="0.5"/>` +
      `<ellipse cx="52.5" cy="39.5" rx="2.6" ry="1.6" fill="#fb7185" opacity="0.5"/>` +
      `<path d="M55 40l13 5v9.5c0 8.5-5.5 13-13 15.5-7.5-2.5-13-7-13-15.5V45Z" fill="url(#${p}-sh)"/>` +
      `<path d="M50 54l3.8 3.8 7.6-8" fill="none" stroke="#78350f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  marathoner: {
    bgStops: ['#fef08a', '#fb923c', '#c2410c'],
    rimColor: '#fde047',
    defs: (p) =>
      sg(`${p}-sh`, '#fed7aa', '#ea580c', '#9a3412') +
      lg(`${p}-hb`, '#fca5a5', '#ef4444', '#991b1b') +
      lg(`${p}-js`, '#38bdf8', '#1d4ed8', '#1e1b4b'),
    markup: (p) =>
      `<path d="M56 26c6-3 12-2 15 2-4 2-8 2-13 3Z" fill="url(#${p}-hb)"/>` +
      `<path d="M56 29c5 0 10 3 12 7-4 0-8-2-12-3Z" fill="url(#${p}-hb)"/>` +
      `<path d="M22 30l-4-15 15 8ZM58 30l4-15-15 8Z" fill="url(#${p}-sh)"/>` +
      `<path d="M23.5 27.5l-1.5-8.5 8.5 4.5ZM56.5 27.5l1.5-8.5-8.5 4.5Z" fill="#fffbeb"/>` +
      `<path d="M20 65c2-12 8-18 20-18s18 6 20 18Z" fill="url(#${p}-js)"/>` +
      `<path d="M35 53c2-2.5 5-5 5-5s3 2.5 5 5c1.5 2 1 5-1.5 6.5-2 1.2-5 1.2-7 0-2.5-1.5-3-4.5-1.5-6.5Z" fill="#fde047"/>` +
      `<ellipse cx="40" cy="38.5" rx="19" ry="16" fill="url(#${p}-sh)"/>` +
      `<path d="M22 40c5-1.8 10.5-2.5 18-2.5s13 .7 18 2.5c-2 8.8-9 14.5-18 14.5S24 48.8 22 40Z" fill="#fffbeb"/>` +
      `<path d="M21.5 31c6-3.5 31-3.5 37 0v5.5c-6-3-31-3-37 0Z" fill="url(#${p}-hb)"/>` +
      `<circle cx="32.8" cy="39.2" r="3" fill="#0f172a"/><circle cx="47.2" cy="39.2" r="3" fill="#0f172a"/>` +
      `<circle cx="33.8" cy="38.1" r="1.1" fill="#ffffff"/><circle cx="48.2" cy="38.1" r="1.1" fill="#ffffff"/>` +
      `<ellipse cx="27.5" cy="43.8" rx="3" ry="1.8" fill="#fb7185" opacity="0.58"/>` +
      `<ellipse cx="52.5" cy="43.8" rx="3" ry="1.8" fill="#fb7185" opacity="0.58"/>` +
      `<ellipse cx="40" cy="43.5" rx="3.2" ry="2.2" fill="#1e293b"/>` +
      `<path d="M35.5 47.5c2.2 2.6 6.8 2.6 9 0" fill="none" stroke="#451a03" stroke-width="2.1" stroke-linecap="round"/>`,
  },
  sprinter: {
    bgStops: ['#67e8f9', '#0284c7', '#1e3a8a'],
    rimColor: '#bae6fd',
    defs: (p) =>
      sg(`${p}-f`, '#fef08a', '#f59e0b', '#b45309') +
      lg(`${p}-g`, '#fda4af', '#f43f5e', '#9f1239'),
    markup: (p) =>
      `<path d="M8 34h10M6 43h9M62 34h10M65 43h9" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" opacity="0.78"/>` +
      `<path d="M23 27l-5-12 13 5ZM57 27l5-12-13 5Z" fill="url(#${p}-f)"/>` +
      `<path d="M21 65c2-12 8-18 19-18s17 6 19 18Z" fill="url(#${p}-f)"/>` +
      `<ellipse cx="40" cy="38" rx="19" ry="16.5" fill="url(#${p}-f)"/>` +
      `<circle cx="29" cy="27" r="2" fill="#78350f"/><circle cx="51" cy="27" r="2" fill="#78350f"/><circle cx="40" cy="24" r="2.2" fill="#78350f"/>` +
      `<path d="M31.5 42.5l-4 7.5M48.5 42.5l4 7.5" stroke="#451a03" stroke-width="2.2" stroke-linecap="round"/>` +
      `<rect x="21" y="31" width="38" height="11.5" rx="5.75" fill="url(#${p}-g)"/>` +
      `<path d="M25.5 34.5h10.5M44.5 34.5h9.5" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.78"/>` +
      `<ellipse cx="40" cy="48.5" rx="9" ry="6" fill="#fef9c3"/>` +
      `<polygon points="36.8,45 43.2,45 40,48.5" fill="#451a03"/>` +
      `<path d="M35 50.5c2.5 2.8 7.5 2.8 10 0" fill="none" stroke="#451a03" stroke-width="2.2" stroke-linecap="round"/>`,
  },
  polyglot: {
    bgStops: ['#6ee7b7', '#0d9488', '#0369a1'],
    rimColor: '#99f6e4',
    defs: (p) =>
      sg(`${p}-r`, '#fda4af', '#ef4444', '#b91c1c') +
      lg(`${p}-w`, '#fde047', '#22c55e', '#0284c7'),
    markup: (p) =>
      `<path d="M29 21c-2-7.5 4.5-10.5 8.5-5 2-5.5 8.5-6.5 9.5 0 3.5-3 6.5 0 4.5 5.5Z" fill="#fde047"/>` +
      `<path d="M24 43c-7.5 5.5-9.5 16-4 23l16-2Z" fill="url(#${p}-w)"/>` +
      `<ellipse cx="41" cy="49" rx="16" ry="17.5" fill="url(#${p}-r)"/>` +
      `<path d="M46 42c8.5 2 14.5 10.5 11.5 20l-14.5-3Z" fill="url(#${p}-w)"/>` +
      `<circle cx="40" cy="31" r="14.5" fill="url(#${p}-r)"/>` +
      `<ellipse cx="44.5" cy="31.5" rx="9.5" ry="8" fill="#ffffff"/>` +
      `<circle cx="44" cy="30.5" r="3.3" fill="#0f172a"/><circle cx="45.2" cy="29.3" r="1.2" fill="#ffffff"/>` +
      `<path d="M50 30c8.5 0 11.5 4.8 10 11.2-3.8-1-6.8-1.5-10-1.5Z" fill="#facc15"/>` +
      `<path d="M50 39c3.8 0 6.2 1 7.2 3.8-3.5 1-5.5 0-7.2-1Z" fill="#334155"/>` +
      `<path d="M15 39l-4.5 4 4.5 4M65 39l4.5 4-4.5 4" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  omniglot: {
    bgStops: ['#a5f3fc', '#0ea5e9', '#1d4ed8'],
    rimColor: '#bae6fd',
    defs: (p) =>
      sg(`${p}-sh`, '#fde047', '#10b981', '#065f46') +
      sg(`${p}-sk`, '#dcfce7', '#4ade80', '#15803d'),
    markup: (p) =>
      `<ellipse cx="16" cy="47" rx="10" ry="6" transform="rotate(-24 16 47)" fill="url(#${p}-sk)"/>` +
      `<ellipse cx="64" cy="47" rx="10" ry="6" transform="rotate(24 64 47)" fill="url(#${p}-sk)"/>` +
      `<ellipse cx="23" cy="62" rx="7" ry="4.5" transform="rotate(24 23 62)" fill="url(#${p}-sk)"/>` +
      `<ellipse cx="57" cy="62" rx="7" ry="4.5" transform="rotate(-24 57 62)" fill="url(#${p}-sk)"/>` +
      `<ellipse cx="40" cy="49" rx="20.5" ry="17.5" fill="url(#${p}-sh)"/>` +
      `<polygon points="40,37 49,42.5 49,53.5 40,59 31,53.5 31,42.5" fill="none" stroke="#fef9c3" stroke-width="1.8" opacity="0.8"/>` +
      `<circle cx="40" cy="26" r="13" fill="url(#${p}-sk)"/>` +
      `<circle cx="34.5" cy="25" r="4.5" fill="#ffffff" fill-opacity="0.55" stroke="#f59e0b" stroke-width="1.7"/>` +
      `<circle cx="45.5" cy="25" r="4.5" fill="#ffffff" fill-opacity="0.55" stroke="#f59e0b" stroke-width="1.7"/>` +
      `<line x1="39" y1="25" x2="41" y2="25" stroke="#f59e0b" stroke-width="1.7"/>` +
      `<circle cx="34.8" cy="25" r="2.2" fill="#0f172a"/><circle cx="45.8" cy="25" r="2.2" fill="#0f172a"/>` +
      `<circle cx="35.6" cy="24.1" r="0.8" fill="#ffffff"/><circle cx="46.6" cy="24.1" r="0.8" fill="#ffffff"/>` +
      `<path d="M35.5 31.8c2.2 2.5 6.8 2.5 9 0" fill="none" stroke="#14532d" stroke-width="2.1" stroke-linecap="round"/>`,
  },
  wordsmith: {
    bgStops: ['#c7d2fe', '#818cf8', '#4338ca'],
    rimColor: '#e0e7ff',
    defs: (p) =>
      sg(`${p}-fx`, '#fdba74', '#ea580c', '#9a3412') +
      lg(`${p}-ql`, '#f0f9ff', '#38bdf8', '#1d4ed8'),
    markup: (p) =>
      `<path d="M21 31l-3-18 16 10ZM59 31l3-18-16 10Z" fill="url(#${p}-fx)"/>` +
      `<path d="M22.5 28l-1-10.5 9.5 6ZM57.5 28l1-10.5-9.5 6Z" fill="#451a03"/>` +
      `<path d="M22 65c2-12 8-18 18-18s16 6 18 18Z" fill="url(#${p}-fx)"/>` +
      `<path d="M33 65l7-13 7 13Z" fill="#fffbeb"/>` +
      `<path d="M19 38.5c0-11.5 9.5-18 21-18s21 6.5 21 18c0 9.5-10.5 15.5-21 16.5C29.5 54 19 48 19 38.5Z" fill="url(#${p}-fx)"/>` +
      `<path d="M19 39.5c6.5 1 11.5 4.2 14.5 10.5 3.2 4.2 9.8 4.2 13 0 3-6.3 8-9.5 14.5-10.5-2 8.5-11.5 14.5-21 15.5-9.5-1-19-7-21-15.5Z" fill="#fffbeb"/>` +
      `<circle cx="32" cy="36" r="5.8" fill="#ffffff" fill-opacity="0.72" stroke="#f59e0b" stroke-width="1.9"/>` +
      `<circle cx="48" cy="36" r="5.8" fill="#ffffff" fill-opacity="0.72" stroke="#f59e0b" stroke-width="1.9"/>` +
      `<line x1="37.8" y1="36" x2="42.2" y2="36" stroke="#f59e0b" stroke-width="1.9"/>` +
      `<circle cx="32.5" cy="36" r="2.6" fill="#0f172a"/><circle cx="48.5" cy="36" r="2.6" fill="#0f172a"/>` +
      `<circle cx="33.4" cy="35" r="0.9" fill="#ffffff"/><circle cx="49.4" cy="35" r="0.9" fill="#ffffff"/>` +
      `<ellipse cx="40" cy="46" rx="3.2" ry="2.3" fill="#1e293b"/>` +
      `<path d="M51 55l17-23c4.2 6.5 1.2 17-7.5 22l-9.5 4Z" fill="url(#${p}-ql)"/>` +
      `<line x1="51" y1="56" x2="65" y2="37" stroke="#ffffff" stroke-width="1.4" opacity="0.85"/>`,
  },
  codeDiet: {
    bgStops: ['#fef3c7', '#fda4af', '#e11d48'],
    rimColor: '#fecdd3',
    defs: (p) =>
      sg(`${p}-fr`, '#bbf7d0', '#22c55e', '#15803d') +
      sg(`${p}-lf`, '#86efac', '#16a34a', '#14532d'),
    markup: (p) =>
      `<ellipse cx="40" cy="65" rx="27" ry="7.5" fill="url(#${p}-lf)"/>` +
      `<ellipse cx="40" cy="48" rx="20.5" ry="15.5" fill="url(#${p}-fr)"/>` +
      `<ellipse cx="40" cy="54" rx="13.5" ry="8.5" fill="#dcfce7"/>` +
      `<circle cx="28" cy="29.5" r="8.5" fill="url(#${p}-fr)"/><circle cx="52" cy="29.5" r="8.5" fill="url(#${p}-fr)"/>` +
      `<circle cx="28" cy="29.5" r="5.4" fill="#fef9c3"/><circle cx="52" cy="29.5" r="5.4" fill="#fef9c3"/>` +
      `<circle cx="28.6" cy="29.5" r="2.9" fill="#0f172a"/><circle cx="52.6" cy="29.5" r="2.9" fill="#0f172a"/>` +
      `<circle cx="29.8" cy="28.2" r="1.1" fill="#ffffff"/><circle cx="53.8" cy="28.2" r="1.1" fill="#ffffff"/>` +
      `<path d="M22 36c6-2 30-2 36 0v3.5c-6-2-30-2-36 0Z" fill="#ffffff"/>` +
      `<path d="M22 37.8c6-1.8 30-1.8 36 0" fill="none" stroke="#f43f5e" stroke-width="1.4"/>` +
      `<path d="M28.5 45.5c5.5 6 17.5 6 23 0" fill="none" stroke="#14532d" stroke-width="2.6" stroke-linecap="round"/>` +
      `<ellipse cx="24" cy="44.5" rx="3.4" ry="2.1" fill="#fb7185" opacity="0.65"/>` +
      `<ellipse cx="56" cy="44.5" rx="3.4" ry="2.1" fill="#fb7185" opacity="0.65"/>`,
  },
  mergeMaster: {
    bgStops: ['#a7f3d0', '#38bdf8', '#2563eb'],
    rimColor: '#bae6fd',
    defs: (p) =>
      sg(`${p}-oc`, '#d8b4fe', '#7c3aed', '#4c1d95') +
      sg(`${p}-nd`, '#fef08a', '#f59e0b', '#b45309') +
      sg(`${p}-m2`, '#a7f3d0', '#10b981', '#047857'),
    markup: (p) =>
      `<path d="M16 55c8-3 16-3 24 4c8-7 16-7 24-4" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.65"/>` +
      `<path d="M25 47c-9 4-14 11-10 16 3 4 10 1 12-5M55 47c9 4 14 11 10 16-3 4-10 1-12-5M33 52c-2 8.5-5.5 13-1 14 4.5 1 6.5-3.5 7.5-9.5M47 52c2 8.5 5.5 13 1 14-4.5 1-6.5-3.5-7.5-9.5" fill="none" stroke="url(#${p}-oc)" stroke-width="7.2" stroke-linecap="round"/>` +
      `<ellipse cx="40" cy="35" rx="20" ry="18" fill="url(#${p}-oc)"/>` +
      `<ellipse cx="32.5" cy="23" rx="7" ry="3.2" transform="rotate(-18 32.5 23)" fill="#ffffff" opacity="0.36"/>` +
      `<circle cx="32.5" cy="37.5" r="3.8" fill="#0f172a"/><circle cx="47.5" cy="37.5" r="3.8" fill="#0f172a"/>` +
      `<circle cx="33.8" cy="36.2" r="1.4" fill="#ffffff"/><circle cx="48.8" cy="36.2" r="1.4" fill="#ffffff"/>` +
      `<ellipse cx="26.5" cy="42" rx="3" ry="1.8" fill="#f472b6" opacity="0.65"/>` +
      `<ellipse cx="53.5" cy="42" rx="3" ry="1.8" fill="#f472b6" opacity="0.65"/>` +
      `<path d="M34.5 44c2.8 3.2 8.2 3.2 11 0" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>` +
      `<circle cx="15.5" cy="54" r="5.5" fill="url(#${p}-nd)"/>` +
      `<circle cx="64.5" cy="54" r="5.5" fill="url(#${p}-m2)"/>` +
      `<circle cx="40" cy="60.5" r="4.5" fill="#ffffff"/>`,
  },
  hawkEye: {
    bgStops: ['#bae6fd', '#0d9488', '#0f172a'],
    rimColor: '#99f6e4',
    defs: (p) =>
      sg(`${p}-pl`, '#92400e', '#57280a', '#291508') +
      sg(`${p}-ch`, '#ffffff', '#f1f5f9', '#cbd5e1') +
      lg(`${p}-bk`, '#fef08a', '#f59e0b', '#b45309'),
    markup: (p) =>
      `<path d="M17 65c3-16 11-26 23-26s20 10 23 26Z" fill="url(#${p}-pl)"/>` +
      `<path d="M29 65l11-18 11 18Z" fill="url(#${p}-ch)"/>` +
      `<path d="M20 35c0-13 9-22 20-22s20 9 20 22c0 10-8 17-20 17S20 45 20 35Z" fill="url(#${p}-pl)"/>` +
      `<path d="M24 38c3-7 9-10 16-10s13 3 16 10c-2 8-8 14-16 14s-14-6-16-14Z" fill="url(#${p}-ch)"/>` +
      `<path d="M23 26l14 6-11 2ZM57 26l-14 6 11 2Z" fill="#291508"/>` +
      `<circle cx="32.5" cy="34.5" r="4.5" fill="#fde047"/><circle cx="47.5" cy="34.5" r="4.5" fill="#fde047"/>` +
      `<circle cx="33" cy="34.5" r="2.2" fill="#0f172a"/><circle cx="48" cy="34.5" r="2.2" fill="#0f172a"/>` +
      `<circle cx="33.8" cy="33.6" r="0.9" fill="#ffffff"/><circle cx="48.8" cy="33.6" r="0.9" fill="#ffffff"/>` +
      `<circle cx="47.5" cy="34.5" r="7.5" fill="none" stroke="#38bdf8" stroke-width="1.8"/>` +
      `<path d="M47.5 25v3M47.5 41v3M38 34.5h3M54 34.5h3" stroke="#38bdf8" stroke-width="1.5" stroke-linecap="round"/>` +
      `<path d="M34.5 39.5c3.5-2.5 7.5-2.5 11 0l-5.5 12Z" fill="url(#${p}-bk)"/>`,
  },
  bugHunter: {
    bgStops: ['#fecdd3', '#fb7185', '#9f1239'],
    rimColor: '#fecdd3',
    defs: (p) =>
      sg(`${p}-ch`, '#a7f3d0', '#10b981', '#047857') +
      sg(`${p}-bg`, '#fda4af', '#ef4444', '#991b1b'),
    markup: (p) =>
      `<path d="M20 53c-10 0-13-10-6.5-14.5 5.5-3.5 10 2.5 6.5 7" fill="none" stroke="url(#${p}-ch)" stroke-width="6.5" stroke-linecap="round"/>` +
      `<path d="M19 52c0-15.5 12.5-26.5 27-23l8 9-3.5 15.5c-9 6.8-22.5 6.8-31.5-1.5Z" fill="url(#${p}-ch)"/>` +
      `<path d="M44 25l7-9.5 7 11.5Z" fill="#34d399"/>` +
      `<circle cx="46.5" cy="35" r="8" fill="#fef08a" stroke="#047857" stroke-width="2.2"/>` +
      `<circle cx="48.2" cy="35" r="3.4" fill="#0f172a"/><circle cx="49.4" cy="33.8" r="1.2" fill="#ffffff"/>` +
      `<ellipse cx="42" cy="45" rx="3" ry="1.8" fill="#fb7185" opacity="0.55"/>` +
      `<path d="M54 45c5.5 0 10-2.5 14-6" fill="none" stroke="#fda4af" stroke-width="3.4" stroke-linecap="round"/>` +
      `<circle cx="67" cy="37.5" r="6" fill="url(#${p}-bg)"/>` +
      `<path d="M62 34c2-2 8-2 10 0" fill="#1e293b"/>` +
      `<circle cx="65" cy="37" r="1.3" fill="#0f172a"/><circle cx="69" cy="39" r="1.3" fill="#0f172a"/><circle cx="66.5" cy="41" r="1.1" fill="#0f172a"/>`,
  },
  necromancer: {
    bgStops: ['#c084fc', '#6d28d9', '#1e1b4b'],
    rimColor: '#e9d5ff',
    defs: (p) =>
      sg(`${p}-ax`, '#fbcfe8', '#f472b6', '#be185d') +
      lg(`${p}-ht`, '#475569', '#1e293b', '#090d16'),
    markup: (p) =>
      `<path d="M21 39l-10-5.5M20 45.5l-11-1M21 52l-10 4.5M59 39l10-5.5M60 45.5l11-1M59 52l10 4.5" stroke="#ec4899" stroke-width="4.6" stroke-linecap="round"/>` +
      `<ellipse cx="40" cy="46.5" rx="20" ry="16.5" fill="url(#${p}-ax)"/>` +
      `<polygon points="40,8 24,28.5 56,28.5" fill="url(#${p}-ht)"/>` +
      `<ellipse cx="40" cy="28.5" rx="21.5" ry="4.8" fill="url(#${p}-ht)"/>` +
      `<path d="M28 26h24" stroke="#facc15" stroke-width="2.8" stroke-linecap="round"/>` +
      `<circle cx="32.5" cy="43.5" r="3.4" fill="#0f172a"/><circle cx="47.5" cy="43.5" r="3.4" fill="#0f172a"/>` +
      `<circle cx="33.6" cy="42.3" r="1.3" fill="#ffffff"/><circle cx="48.6" cy="42.3" r="1.3" fill="#ffffff"/>` +
      `<ellipse cx="27" cy="48.5" rx="3" ry="1.8" fill="#be185d" opacity="0.35"/>` +
      `<ellipse cx="53" cy="48.5" rx="3" ry="1.8" fill="#be185d" opacity="0.35"/>` +
      `<path d="M33.5 51c3.2 3.8 9.8 3.8 13 0" fill="none" stroke="#831843" stroke-width="2.5" stroke-linecap="round"/>` +
      `<polygon points="57,51 67,51 62,57 67,63 57,63 62,57" fill="#fde047"/>`,
  },
  teamPlayer: {
    bgStops: ['#bae6fd', '#60a5fa', '#4f46e5'],
    rimColor: '#e0f2fe',
    defs: (p) =>
      sg(`${p}-pg`, '#64748b', '#1e293b', '#090d16') +
      sg(`${p}-bl`, '#ffffff', '#f8fafc', '#cbd5e1'),
    markup: (p) =>
      `<ellipse cx="20" cy="51" rx="12.5" ry="15" fill="url(#${p}-pg)"/>` +
      `<ellipse cx="20" cy="54.5" rx="8.2" ry="9.8" fill="url(#${p}-bl)"/>` +
      `<rect x="11.5" y="45" width="17" height="4.5" rx="2.2" fill="#f43f5e"/>` +
      `<circle cx="16.8" cy="41.5" r="2.1" fill="#ffffff"/><circle cx="23.2" cy="41.5" r="2.1" fill="#ffffff"/>` +
      `<circle cx="17.2" cy="41.5" r="1" fill="#0f172a"/><circle cx="23.6" cy="41.5" r="1" fill="#0f172a"/>` +
      `<polygon points="18.2,43.8 21.8,43.8 20,46.8" fill="#f59e0b"/>` +
      `<ellipse cx="60" cy="51" rx="12.5" ry="15" fill="url(#${p}-pg)"/>` +
      `<ellipse cx="60" cy="54.5" rx="8.2" ry="9.8" fill="url(#${p}-bl)"/>` +
      `<rect x="51.5" y="45" width="17" height="4.5" rx="2.2" fill="#10b981"/>` +
      `<circle cx="56.8" cy="41.5" r="2.1" fill="#ffffff"/><circle cx="63.2" cy="41.5" r="2.1" fill="#ffffff"/>` +
      `<circle cx="57.2" cy="41.5" r="1" fill="#0f172a"/><circle cx="63.6" cy="41.5" r="1" fill="#0f172a"/>` +
      `<polygon points="58.2,43.8 61.8,43.8 60,46.8" fill="#f59e0b"/>` +
      `<ellipse cx="40" cy="46.5" rx="16" ry="20" fill="url(#${p}-pg)"/>` +
      `<ellipse cx="40" cy="51.5" rx="10.8" ry="12.8" fill="url(#${p}-bl)"/>` +
      `<rect x="28" y="42" width="24" height="5.5" rx="2.75" fill="#fbbf24"/>` +
      `<circle cx="34.5" cy="35.5" r="3" fill="#ffffff"/><circle cx="45.5" cy="35.5" r="3" fill="#ffffff"/>` +
      `<circle cx="35.2" cy="35.5" r="1.5" fill="#0f172a"/><circle cx="46.2" cy="35.5" r="1.5" fill="#0f172a"/>` +
      `<ellipse cx="30" cy="39.5" rx="2.4" ry="1.4" fill="#fb7185" opacity="0.65"/>` +
      `<ellipse cx="50" cy="39.5" rx="2.4" ry="1.4" fill="#fb7185" opacity="0.65"/>` +
      `<polygon points="37,38.5 43,38.5 40,43.2" fill="#f97316"/>`,
  },
  explorer: {
    bgStops: ['#fef08a', '#34d399', '#0369a1'],
    rimColor: '#fde68a',
    defs: (p) =>
      sg(`${p}-cg`, '#fed7aa', '#f59e0b', '#b45309') +
      lg(`${p}-ht`, '#fffbeb', '#d6d3d1', '#78716c'),
    markup: (p) =>
      `<path d="M21 33l-5-17 15 8ZM59 33l5-17-15 8Z" fill="url(#${p}-cg)"/>` +
      `<path d="M22.5 30l-2-9.5 8.5 5ZM57.5 30l2-9.5-8.5 5Z" fill="#fecdd3"/>` +
      `<path d="M21 65c2-12 8-18 19-18s17 6 19 18Z" fill="url(#${p}-cg)"/>` +
      `<polygon points="29,50 51,50 40,62" fill="#ef4444"/>` +
      `<ellipse cx="40" cy="39.5" rx="18.5" ry="15.5" fill="url(#${p}-cg)"/>` +
      `<path d="M24 42.5c4.5-2.2 10-3.2 16-3.2s11.5 1 16 3.2c-2 8.5-8.5 12.8-16 12.8s-14-4.3-16-12.8Z" fill="#fffbeb"/>` +
      `<path d="M24 25.5c2-9.5 30-9.5 32 0Z" fill="url(#${p}-ht)"/>` +
      `<ellipse cx="40" cy="25.5" rx="20.5" ry="4" fill="url(#${p}-ht)"/>` +
      `<path d="M25.5 23.5h29" stroke="#92400e" stroke-width="2.4" stroke-linecap="round"/>` +
      `<circle cx="33" cy="37.5" r="3" fill="#0f172a"/><circle cx="47" cy="37.5" r="3" fill="#0f172a"/>` +
      `<circle cx="34" cy="36.4" r="1.1" fill="#ffffff"/><circle cx="48" cy="36.4" r="1.1" fill="#ffffff"/>` +
      `<ellipse cx="40" cy="42.5" rx="3.2" ry="2.3" fill="#1e293b"/>` +
      `<path d="M35.5 46.5c2.2 2.6 6.8 2.6 9 0" fill="none" stroke="#451a03" stroke-width="2.1" stroke-linecap="round"/>` +
      `<circle cx="57" cy="54.5" r="8.2" fill="#fef3c7" stroke="#b45309" stroke-width="2.2"/>` +
      `<polygon points="57,49 59.8,54.5 57,60 54.2,54.5" fill="#ef4444"/>`,
  },
  starMagnet: {
    bgStops: ['#a5b4fc', '#6366f1', '#1e1b4b'],
    rimColor: '#fde047',
    defs: (p) =>
      sg(`${p}-cb`, '#fef3c7', '#f59e0b', '#92400e') +
      sg(`${p}-st`, '#ffffff', '#fde047', '#d97706'),
    markup: (p) =>
      `<circle cx="24" cy="23" r="7.2" fill="url(#${p}-cb)"/><circle cx="56" cy="23" r="7.2" fill="url(#${p}-cb)"/>` +
      `<circle cx="24" cy="23" r="3.6" fill="#fef3c7"/><circle cx="56" cy="23" r="3.6" fill="#fef3c7"/>` +
      `<path d="M20 65c2-12 8-19 20-19s18 7 20 19Z" fill="url(#${p}-cb)"/>` +
      `<ellipse cx="40" cy="37" rx="19" ry="16" fill="url(#${p}-cb)"/>` +
      `<ellipse cx="40" cy="42.5" rx="9" ry="6.2" fill="#fffbeb"/>` +
      `<circle cx="32.5" cy="35.5" r="3.2" fill="#0f172a"/><circle cx="47.5" cy="35.5" r="3.2" fill="#0f172a"/>` +
      `<circle cx="33.6" cy="34.4" r="1.2" fill="#fde047"/><circle cx="48.6" cy="34.4" r="1.2" fill="#fde047"/>` +
      `<ellipse cx="27" cy="40.5" rx="3" ry="1.8" fill="#fb7185" opacity="0.58"/>` +
      `<ellipse cx="53" cy="40.5" rx="3" ry="1.8" fill="#fb7185" opacity="0.58"/>` +
      `<ellipse cx="40" cy="40.2" rx="3.2" ry="2.2" fill="#451a03"/>` +
      `<path d="M36 44.5c2 2.2 6 2.2 8 0" fill="none" stroke="#451a03" stroke-width="2" stroke-linecap="round"/>` +
      `<polygon points="40,45.5 43.4,52.5 51.2,53.6 45.6,59 47,66.6 40,62.9 33,66.6 34.4,59 28.8,53.6 36.6,52.5" fill="url(#${p}-st)"/>` +
      `<circle cx="26.5" cy="56.5" r="4.8" fill="url(#${p}-cb)"/><circle cx="53.5" cy="56.5" r="4.8" fill="url(#${p}-cb)"/>`,
  },
  trendSetter: {
    bgStops: ['#4c1d95', '#be185d', '#fb923c'],
    rimColor: '#fde047',
    defs: (p) =>
      sg(`${p}-rp`, '#fdba74', '#ea580c', '#9a3412') +
      lg(`${p}-rk`, '#ffffff', '#e2e8f0', '#94a3b8') +
      lg(`${p}-fl`, '#fef08a', '#f97316', '#dc2626'),
    markup: (p) =>
      `<path d="M23 57c-9 3-13 9-12 12 3 1 9-3 12-12Z" fill="url(#${p}-fl)"/>` +
      `<path d="M20 58l36-36c6-4 12-5 14-3 2 2 1 8-3 14L31 69Z" fill="url(#${p}-rk)"/>` +
      `<path d="M56 22c6-4 12-5 14-3 2 2 1 8-3 14Z" fill="#ef4444"/>` +
      `<path d="M22 50l-10 3 6 6ZM35 63l-3 10-6-6Z" fill="#ef4444"/>` +
      `<circle cx="48" cy="36" r="5" fill="#38bdf8" stroke="#1e293b" stroke-width="1.8"/>` +
      `<circle cx="35" cy="33" r="13.5" fill="url(#${p}-rp)"/>` +
      `<path d="M25 24l-3-10 9 5ZM45 24l3-10-9 5Z" fill="url(#${p}-rp)"/>` +
      `<circle cx="29.5" cy="31.5" r="4.8" fill="#fef08a" stroke="#78350f" stroke-width="1.8"/>` +
      `<circle cx="40.5" cy="31.5" r="4.8" fill="#fef08a" stroke="#78350f" stroke-width="1.8"/>` +
      `<circle cx="30" cy="31.5" r="2.2" fill="#0f172a"/><circle cx="41" cy="31.5" r="2.2" fill="#0f172a"/>` +
      `<ellipse cx="35" cy="39" rx="6.5" ry="4.2" fill="#fffbeb"/>` +
      `<ellipse cx="35" cy="37.5" rx="2.4" ry="1.6" fill="#1e293b"/>`,
  },
  socialButterfly: {
    bgStops: ['#c7d2fe', '#8b5cf6', '#4c1d95'],
    rimColor: '#e9d5ff',
    defs: (p) =>
      sg(`${p}-w1`, '#fef08a', '#f97316', '#dc2626') +
      sg(`${p}-w2`, '#fbcfe8', '#f43f5e', '#9f1239') +
      sg(`${p}-bd`, '#fffbeb', '#fde68a', '#d97706'),
    markup: (p) =>
      `<path d="M36 25c-4-7.5-9.5-11.5-13-9.5M44 25c4-7.5 9.5-11.5 13-9.5" fill="none" stroke="#fef08a" stroke-width="2.4" stroke-linecap="round"/>` +
      `<circle cx="23" cy="15.5" r="2.4" fill="#fde047"/><circle cx="57" cy="15.5" r="2.4" fill="#fde047"/>` +
      `<path d="M36 41C25 19 9 15 8 29c-1 11 8 19 24 19Z" fill="url(#${p}-w1)" stroke="#4c1d95" stroke-width="2"/>` +
      `<path d="M44 41c11-22 27-26 28-12c1 11-8 19-24 19Z" fill="url(#${p}-w1)" stroke="#4c1d95" stroke-width="2"/>` +
      `<path d="M36 46c-15 0-22 8-17 16c4 6.5 14 3.5 18-9Z" fill="url(#${p}-w2)" stroke="#4c1d95" stroke-width="2"/>` +
      `<path d="M44 46c15 0 22 8 17 16c-4 6.5-14 3.5-18-9Z" fill="url(#${p}-w2)" stroke="#4c1d95" stroke-width="2"/>` +
      `<circle cx="17" cy="29" r="3" fill="#ffffff" opacity="0.88"/><circle cx="63" cy="29" r="3" fill="#ffffff" opacity="0.88"/>` +
      `<circle cx="23" cy="56" r="2.4" fill="#ffffff" opacity="0.82"/><circle cx="57" cy="56" r="2.4" fill="#ffffff" opacity="0.82"/>` +
      `<ellipse cx="40" cy="50" rx="8" ry="12.5" fill="url(#${p}-bd)"/>` +
      `<circle cx="40" cy="34" r="11" fill="url(#${p}-bd)"/>` +
      `<circle cx="35.8" cy="33.5" r="2.7" fill="#0f172a"/><circle cx="44.2" cy="33.5" r="2.7" fill="#0f172a"/>` +
      `<circle cx="36.8" cy="32.4" r="1" fill="#ffffff"/><circle cx="45.2" cy="32.4" r="1" fill="#ffffff"/>` +
      `<ellipse cx="32.5" cy="37.5" rx="2.4" ry="1.4" fill="#fb7185" opacity="0.65"/>` +
      `<ellipse cx="47.5" cy="37.5" rx="2.4" ry="1.4" fill="#fb7185" opacity="0.65"/>` +
      `<path d="M36.5 39c2 2.2 5 2.2 7 0" fill="none" stroke="#78350f" stroke-width="2.1" stroke-linecap="round"/>`,
  },
  soloArtist: {
    bgStops: ['#bae6fd', '#60a5fa', '#334155'],
    rimColor: '#e2e8f0',
    defs: (p) =>
      sg(`${p}-wf`, '#ffffff', '#e2e8f0', '#64748b') +
      lg(`${p}-cr`, '#fef9c3', '#facc15', '#b45309'),
    markup: (p) =>
      `<path d="M22 33l-2-16 14 9ZM58 33l2-16-14 9Z" fill="url(#${p}-wf)"/>` +
      `<path d="M23.5 30l-1-9.5 8.5 5.5ZM56.5 30l1-9.5-8.5 5.5Z" fill="#94a3b8"/>` +
      `<path d="M20 65c2-12 8-19 20-19s18 7 20 19Z" fill="url(#${p}-wf)"/>` +
      `<path d="M22 41c0-11.5 8.5-18.5 18-18.5s18 7 18 18.5c0 9.5-8.5 15.5-18 16.5-9.5-1-18-7-18-16.5Z" fill="url(#${p}-wf)"/>` +
      `<path d="M22 41c5.5 1 9.5 4.2 12.5 9.5 3.2 4.2 7.8 4.2 11 0 3-5.3 7-8.5 12.5-9.5-2 8.5-8.5 14.5-18 15.5-9.5-1-16-7-18-15.5Z" fill="#ffffff"/>` +
      `<polygon points="27,24 29.5,12 35,18.5 40,9.5 45,18.5 50.5,12 53,24" fill="url(#${p}-cr)"/>` +
      `<circle cx="40" cy="19.5" r="2.2" fill="#38bdf8"/>` +
      `<circle cx="33" cy="39" r="3" fill="#0f172a"/><circle cx="47" cy="39" r="3" fill="#0f172a"/>` +
      `<circle cx="34" cy="37.8" r="1.1" fill="#ffffff"/><circle cx="48" cy="37.8" r="1.1" fill="#ffffff"/>` +
      `<polygon points="36.8,44.5 43.2,44.5 40,49" fill="#1e293b"/>` +
      `<path d="M35.5 51c2.2 2.2 6.8 2.2 9 0" fill="none" stroke="#334155" stroke-width="2.1" stroke-linecap="round"/>`,
  },
  archivist: {
    bgStops: ['#fef3c7', '#34d399', '#065f46'],
    rimColor: '#fde68a',
    defs: (p) =>
      sg(`${p}-cp`, '#fed7aa', '#d97706', '#78350f') +
      lg(`${p}-vs`, '#6ee7b7', '#059669', '#064e3b') +
      lg(`${p}-bk`, '#fb7185', '#9f1239', '#4c0519'),
    markup: (p) =>
      `<circle cx="24" cy="23" r="6.5" fill="url(#${p}-cp)"/><circle cx="56" cy="23" r="6.5" fill="url(#${p}-cp)"/>` +
      `<circle cx="24" cy="23" r="3.2" fill="#fde68a"/><circle cx="56" cy="23" r="3.2" fill="#fde68a"/>` +
      `<ellipse cx="40" cy="39.5" rx="19" ry="16" fill="url(#${p}-cp)"/>` +
      `<ellipse cx="29.5" cy="43.5" rx="7.5" ry="5.8" fill="#fef3c7"/><ellipse cx="50.5" cy="43.5" rx="7.5" ry="5.8" fill="#fef3c7"/>` +
      `<path d="M22 28c5.5-6.5 30.5-6.5 36 0l-3.5 5.2H25.5Z" fill="url(#${p}-vs)"/>` +
      `<circle cx="33" cy="38" r="2.9" fill="#0f172a"/><circle cx="47" cy="38" r="2.9" fill="#0f172a"/>` +
      `<circle cx="34" cy="36.9" r="1.1" fill="#ffffff"/><circle cx="48" cy="36.9" r="1.1" fill="#ffffff"/>` +
      `<ellipse cx="40" cy="42" rx="2.8" ry="1.9" fill="#451a03"/>` +
      `<rect x="37" y="44.5" width="6" height="4.5" rx="1.5" fill="#ffffff"/>` +
      `<rect x="20" y="51" width="40" height="15" rx="4" fill="url(#${p}-bk)"/>` +
      `<rect x="23" y="54" width="34" height="9" rx="2" fill="#fffbeb"/>` +
      `<rect x="36.5" y="51" width="7" height="15" rx="1.5" fill="#facc15"/>`,
  },
  githubVeteran: {
    bgStops: ['#fef08a', '#0d9488', '#134e4a'],
    rimColor: '#fde68a',
    defs: (p) =>
      sg(`${p}-tr`, '#86efac', '#16a34a', '#14532d') +
      lg(`${p}-sh`, '#fde68a', '#d97706', '#78350f'),
    markup: (p) =>
      `<ellipse cx="40" cy="57" rx="22" ry="13" fill="url(#${p}-sh)"/>` +
      `<ellipse cx="40" cy="36" rx="17" ry="15" fill="url(#${p}-tr)"/>` +
      `<circle cx="33" cy="35" r="5" fill="none" stroke="#facc15" stroke-width="2.2"/><circle cx="47" cy="35" r="5" fill="none" stroke="#facc15" stroke-width="2.2"/>` +
      `<line x1="38" y1="35" x2="42" y2="35" stroke="#facc15" stroke-width="2"/>` +
      `<circle cx="33" cy="35" r="2.5" fill="#0f172a"/><circle cx="47" cy="35" r="2.5" fill="#0f172a"/>` +
      `<circle cx="33.9" cy="34" r="0.9" fill="#ffffff"/><circle cx="47.9" cy="34" r="0.9" fill="#ffffff"/>` +
      `<path d="M35 43c2.5 2.4 7.5 2.4 10 0" fill="none" stroke="#14532d" stroke-width="2.2" stroke-linecap="round"/>` +
      `<polygon points="40,51 42,55.5 47,56 43.2,59 44.3,64 40,61.4 35.7,64 36.8,59 33,56 38,55.5" fill="#fef08a"/>`,
  },
  prolificBuilder: {
    bgStops: ['#fed7aa', '#fbbf24', '#b45309'],
    rimColor: '#fef08a',
    defs: (p) =>
      sg(`${p}-bv`, '#d97706', '#92400e', '#451a03') +
      lg(`${p}-ht`, '#fef08a', '#facc15', '#ca8a04'),
    markup: (p) =>
      `<circle cx="24" cy="28" r="6" fill="url(#${p}-bv)"/><circle cx="56" cy="28" r="6" fill="url(#${p}-bv)"/>` +
      `<path d="M19 66c2-12 9-18 21-18s19 6 21 18Z" fill="#0284c7"/>` +
      `<ellipse cx="40" cy="40" rx="18.5" ry="15" fill="url(#${p}-bv)"/>` +
      `<path d="M21 32c2-11 9-16 19-16s17 5 19 16Z" fill="url(#${p}-ht)"/>` +
      `<rect x="18" y="30" width="44" height="4.5" rx="2.2" fill="#eab308"/>` +
      `<ellipse cx="40" cy="45" rx="8.5" ry="5.5" fill="#fef3c7"/>` +
      `<circle cx="33" cy="39" r="2.7" fill="#0f172a"/><circle cx="47" cy="39" r="2.7" fill="#0f172a"/>` +
      `<circle cx="33.9" cy="38" r="1" fill="#ffffff"/><circle cx="47.9" cy="38" r="1" fill="#ffffff"/>` +
      `<ellipse cx="40" cy="42.5" rx="3" ry="2" fill="#1e293b"/>` +
      `<rect x="37" y="45" width="6" height="4.8" rx="1.5" fill="#ffffff"/>`,
  },
  forkMagnet: {
    bgStops: ['#fecdd3', '#fb7185', '#9f1239'],
    rimColor: '#fda4af',
    defs: (p) =>
      sg(`${p}-rp`, '#fb923c', '#c2410c', '#7c2d12') +
      lg(`${p}-mg`, '#fca5a5', '#ef4444', '#991b1b'),
    markup: (p) =>
      `<path d="M21 28l-2-11 11 5ZM59 28l2-11-11 5Z" fill="url(#${p}-rp)"/>` +
      `<path d="M23 26l-1-6 6 3ZM57 26l1-6-6 3Z" fill="#fffbeb"/>` +
      `<ellipse cx="40" cy="38" rx="19" ry="15.5" fill="url(#${p}-rp)"/>` +
      `<ellipse cx="29" cy="42" rx="7.5" ry="5.5" fill="#fffbeb"/><ellipse cx="51" cy="42" rx="7.5" ry="5.5" fill="#fffbeb"/>` +
      `<circle cx="32.5" cy="36" r="2.8" fill="#0f172a"/><circle cx="47.5" cy="36" r="2.8" fill="#0f172a"/>` +
      `<circle cx="33.4" cy="35" r="1" fill="#ffffff"/><circle cx="48.4" cy="35" r="1" fill="#ffffff"/>` +
      `<ellipse cx="40" cy="41.5" rx="3.2" ry="2.2" fill="#1e293b"/>` +
      `<path d="M31 50v7a9 9 0 0 0 18 0v-7" fill="none" stroke="url(#${p}-mg)" stroke-width="5.5"/>` +
      `<rect x="28" y="47" width="6" height="4.5" rx="1" fill="#e2e8f0"/><rect x="46" y="47" width="6" height="4.5" rx="1" fill="#e2e8f0"/>`,
  },
  stargazer: {
    bgStops: ['#c7d2fe', '#6366f1', '#1e1b4b'],
    rimColor: '#a5b4fc',
    defs: (p) =>
      sg(`${p}-kl`, '#e2e8f0', '#94a3b8', '#475569') +
      lg(`${p}-tb`, '#fef08a', '#f59e0b', '#92400e'),
    markup: (p) =>
      `<circle cx="21" cy="31" r="9.5" fill="url(#${p}-kl)"/><circle cx="59" cy="31" r="9.5" fill="url(#${p}-kl)"/>` +
      `<circle cx="21" cy="31" r="5" fill="#f8fafc"/><circle cx="59" cy="31" r="5" fill="#f8fafc"/>` +
      `<ellipse cx="40" cy="38" rx="18" ry="16" fill="url(#${p}-kl)"/>` +
      `<circle cx="32.5" cy="36" r="2.8" fill="#0f172a"/><circle cx="47.5" cy="36" r="2.8" fill="#0f172a"/>` +
      `<circle cx="33.4" cy="35" r="1" fill="#ffffff"/><circle cx="48.4" cy="35" r="1" fill="#ffffff"/>` +
      `<ellipse cx="40" cy="41.5" rx="4.5" ry="6" fill="#1e293b"/>` +
      `<g transform="translate(41,56) rotate(-18)">` +
      `<rect x="-15" y="-3" width="6" height="6" rx="1.5" fill="#475569"/>` +
      `<path d="M-10-3.6L11-5.4V5.4L-10 3.6Z" fill="url(#${p}-tb)"/>` +
      `<rect x="9.5" y="-5.8" width="5.5" height="11.6" rx="1.6" fill="#d97706"/>` +
      `<ellipse cx="15" cy="0" rx="1.6" ry="5" fill="#38bdf8"/>` +
      `<path d="M-8-2.2L9-3.6" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity="0.65"/>` +
      `</g>` +
      `<polygon points="63,14 65,19 70,19.5 66.2,22.8 67.4,27.5 63,25 58.6,27.5 59.8,22.8 56,19.5 61,19" fill="#fef08a"/>`,
  },
  stackSpecialist: {
    bgStops: ['#bae6fd', '#0284c7', '#0c4a6e'],
    rimColor: '#7dd3fc',
    defs: (p) =>
      sg(`${p}-sl`, '#f8fafc', '#cbd5e1', '#64748b') +
      lg(`${p}-gm`, '#bae6fd', '#38bdf8', '#1d4ed8'),
    markup: (p) =>
      `<circle cx="24" cy="24" r="6" fill="url(#${p}-sl)"/><circle cx="56" cy="24" r="6" fill="url(#${p}-sl)"/>` +
      `<ellipse cx="40" cy="38" rx="18.5" ry="15.5" fill="url(#${p}-sl)"/>` +
      `<circle cx="29" cy="29" r="2.2" fill="#475569" opacity="0.55"/><circle cx="51" cy="29" r="2.2" fill="#475569" opacity="0.55"/>` +
      `<circle cx="33" cy="37" r="2.9" fill="#0284c7"/><circle cx="47" cy="37" r="2.9" fill="#0284c7"/>` +
      `<circle cx="33.9" cy="36" r="1" fill="#ffffff"/><circle cx="47.9" cy="36" r="1" fill="#ffffff"/>` +
      `<polygon points="37,42 43,42 40,45.5" fill="#1e293b"/>` +
      `<polygon points="32,50 48,50 53,57 40,68 27,57" fill="url(#${p}-gm)"/>` +
      `<polygon points="32,50 48,50 44,57 36,57" fill="#e0f2fe" opacity="0.75"/>`,
  },
  liveShipper: {
    bgStops: ['#a7f3d0', '#059669', '#064e3b'],
    rimColor: '#6ee7b7',
    defs: (p) =>
      sg(`${p}-pg`, '#334155', '#0f172a', '#020617') +
      lg(`${p}-cp`, '#ffffff', '#e2e8f0', '#94a3b8'),
    markup: (p) =>
      `<ellipse cx="40" cy="44" rx="20" ry="21" fill="url(#${p}-pg)"/>` +
      `<ellipse cx="40" cy="49" rx="14" ry="15" fill="#f8fafc"/>` +
      `<path d="M23 26c4-8 30-8 34 0Z" fill="url(#${p}-cp)"/>` +
      `<rect x="24" y="25" width="32" height="4" rx="2" fill="#0284c7"/>` +
      `<circle cx="33" cy="38" r="2.8" fill="#0f172a"/><circle cx="47" cy="38" r="2.8" fill="#0f172a"/>` +
      `<circle cx="33.9" cy="37" r="1" fill="#ffffff"/><circle cx="47.9" cy="37" r="1" fill="#ffffff"/>` +
      `<polygon points="35.5,42.5 44.5,42.5 40,48" fill="#f59e0b"/>` +
      `<circle cx="40" cy="58" r="5" fill="#10b981"/>`,
  },
  openSourceCitizen: {
    bgStops: ['#bbf7d0', '#22c55e', '#14532d'],
    rimColor: '#86efac',
    defs: (p) =>
      sg(`${p}-gd`, '#fde68a', '#f59e0b', '#b45309') +
      lg(`${p}-md`, '#6ee7b7', '#10b981', '#047857'),
    markup: (p) =>
      `<ellipse cx="22" cy="38" rx="6.5" ry="12" fill="url(#${p}-gd)"/><ellipse cx="58" cy="38" rx="6.5" ry="12" fill="url(#${p}-gd)"/>` +
      `<ellipse cx="40" cy="37" rx="18" ry="16" fill="url(#${p}-gd)"/>` +
      `<ellipse cx="40" cy="43" rx="8.5" ry="6" fill="#fffbeb"/>` +
      `<circle cx="33" cy="35" r="2.8" fill="#0f172a"/><circle cx="47" cy="35" r="2.8" fill="#0f172a"/>` +
      `<circle cx="33.9" cy="34" r="1" fill="#ffffff"/><circle cx="47.9" cy="34" r="1" fill="#ffffff"/>` +
      `<ellipse cx="40" cy="40.5" rx="3.4" ry="2.3" fill="#1e293b"/>` +
      `<circle cx="40" cy="58" r="8.5" fill="url(#${p}-md)"/>` +
      `<path d="M36 58l2.8 2.8L44.5 55" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  longTermMaintainer: {
    bgStops: ['#fef3c7', '#f59e0b', '#78350f'],
    rimColor: '#fde68a',
    defs: (p) =>
      sg(`${p}-bg`, '#64748b', '#334155', '#0f172a') +
      lg(`${p}-wt`, '#fef08a', '#f59e0b', '#b45309'),
    markup: (p) =>
      `<circle cx="24" cy="24" r="6" fill="url(#${p}-bg)"/><circle cx="56" cy="24" r="6" fill="url(#${p}-bg)"/>` +
      `<ellipse cx="40" cy="37" rx="18.5" ry="15.5" fill="#f8fafc"/>` +
      `<path d="M24 31c4-7 10-9 13-6l-4 17-10-4ZM56 31c-4-7-10-9-13-6l4 17 10-4Z" fill="url(#${p}-bg)"/>` +
      `<circle cx="33" cy="36" r="2.7" fill="#0f172a"/><circle cx="47" cy="36" r="2.7" fill="#0f172a"/>` +
      `<circle cx="33.9" cy="35" r="1" fill="#ffffff"/><circle cx="47.9" cy="35" r="1" fill="#ffffff"/>` +
      `<ellipse cx="40" cy="42" rx="3.2" ry="2.2" fill="#0f172a"/>` +
      `<circle cx="40" cy="57" r="9" fill="url(#${p}-wt)"/>` +
      `<circle cx="40" cy="57" r="6.2" fill="#fffbeb"/>` +
      `<path d="M40 57v-4M40 57l3.5 2" stroke="#0f172a" stroke-width="1.8" stroke-linecap="round"/>`,
  },
  activeFleet: {
    bgStops: ['#bae6fd', '#38bdf8', '#1d4ed8'],
    rimColor: '#e0f2fe',
    defs: (p) =>
      sg(`${p}-fl`, '#94a3b8', '#475569', '#1e293b') +
      lg(`${p}-sc`, '#2dd4bf', '#0d9488', '#115e59'),
    markup: (p) =>
      `<ellipse cx="40" cy="40" rx="18" ry="16" fill="url(#${p}-fl)"/>` +
      `<ellipse cx="40" cy="44" rx="13" ry="11" fill="#f8fafc"/>` +
      `<rect x="24" y="29" width="14" height="9" rx="4.5" fill="#38bdf8" stroke="#f59e0b" stroke-width="2.2"/>` +
      `<rect x="42" y="29" width="14" height="9" rx="4.5" fill="#38bdf8" stroke="#f59e0b" stroke-width="2.2"/>` +
      `<line x1="38" y1="33.5" x2="42" y2="33.5" stroke="#f59e0b" stroke-width="2.2"/>` +
      `<polygon points="36,41 44,41 40,48" fill="#f59e0b"/>` +
      `<path d="M23 53h34l-4 9H27Z" fill="url(#${p}-sc)"/>` +
      `<path d="M51 56l13 5-5 6-10-4Z" fill="url(#${p}-sc)"/>`,
  },
  topicTagger: {
    bgStops: ['#ddd6fe', '#8b5cf6', '#4c1d95'],
    rimColor: '#c4b5fd',
    defs: (p) =>
      sg(`${p}-ct`, '#fed7aa', '#fb923c', '#c2410c') +
      lg(`${p}-tg`, '#a78bfa', '#7c3aed', '#4c1d95'),
    markup: (p) =>
      `<path d="M22 30l-3-14 14 7ZM58 30l3-14-14 7Z" fill="url(#${p}-ct)"/>` +
      `<path d="M23.5 27.5l-1.5-8 8 4ZM56.5 27.5l1.5-8-8 4Z" fill="#fda4af"/>` +
      `<ellipse cx="40" cy="39" rx="18.5" ry="15.5" fill="url(#${p}-ct)"/>` +
      `<circle cx="33" cy="38" r="2.9" fill="#0f172a"/><circle cx="47" cy="38" r="2.9" fill="#0f172a"/>` +
      `<circle cx="33.9" cy="37" r="1" fill="#ffffff"/><circle cx="47.9" cy="37" r="1" fill="#ffffff"/>` +
      `<polygon points="37.5,42 42.5,42 40,45" fill="#fb7185"/>` +
      `<rect x="26" y="52" width="28" height="12" rx="4" fill="url(#${p}-tg)"/>` +
      `<path d="M36 56h8M35 60h8M38.5 54l-1.5 8M42.5 54l-1.5 8" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>`,
  },
};
