export interface ClaySculpture {
  topColor: string;
  midColor: string;
  deepColor: string;
  defs: (prefix: string) => string;
  markup: (prefix: string) => string;
}

function sphereGrad(id: string, hi: string, mid: string, lo: string): string {
  return `<radialGradient id="${id}" cx="32%" cy="26%" r="72%">
    <stop offset="0%" stop-color="${hi}" />
    <stop offset="55%" stop-color="${mid}" />
    <stop offset="100%" stop-color="${lo}" />
  </radialGradient>`;
}

function linearGrad(id: string, hi: string, mid: string, lo: string): string {
  return `<linearGradient id="${id}" x1="15%" y1="10%" x2="85%" y2="92%">
    <stop offset="0%" stop-color="${hi}" />
    <stop offset="52%" stop-color="${mid}" />
    <stop offset="100%" stop-color="${lo}" />
  </linearGradient>`;
}

export const claySculptures: Record<string, ClaySculpture> = {
  nightOwl: {
    topColor: '#93c5fd',
    midColor: '#3b82f6',
    deepColor: '#1d4ed8',
    defs: (p) =>
      sphereGrad(`${p}-moon`, '#fef08a', '#f59e0b', '#9a3412') +
      sphereGrad(`${p}-star`, '#fef9c3', '#f59e0b', '#b45309'),
    markup: (p) =>
      `<path d="M46 14a25 25 0 1 0 18 41 17 17 0 1 1-18-41Z" transform="translate(3,5)" fill="#090d16" opacity="0.26"/>` +
      `<path d="M46 14a25 25 0 1 0 18 41 17 17 0 1 1-18-41Z" fill="url(#${p}-moon)" stroke="url(#${p}-moon)" stroke-width="3.5" stroke-linejoin="round"/>` +
      `<path d="M29 24c-5 7-6 15-4 22" fill="none" stroke="#ffffff" stroke-width="3.6" stroke-linecap="round" opacity="0.62"/>` +
      `<polygon points="56,17 58.8,23.5 65.8,24.2 60.4,28.8 62,35.6 56,32 50,35.6 51.6,28.8 46.2,24.2 53.2,23.5" transform="translate(2,3)" fill="#090d16" opacity="0.22"/>` +
      `<polygon points="56,17 58.8,23.5 65.8,24.2 60.4,28.8 62,35.6 56,32 50,35.6 51.6,28.8 46.2,24.2 53.2,23.5" fill="url(#${p}-star)" stroke="url(#${p}-star)" stroke-width="2.5" stroke-linejoin="round"/>`,
  },
  earlyBird: {
    topColor: '#fdba74',
    midColor: '#f97316',
    deepColor: '#c2410c',
    defs: (p) =>
      sphereGrad(`${p}-sun`, '#fef08a', '#fb923c', '#c2410c') +
      sphereGrad(`${p}-cloud`, '#ffffff', '#e2ecf8', '#9eb8d9'),
    markup: (p) =>
      `<circle cx="40" cy="38" r="18" transform="translate(2,4)" fill="#090d16" opacity="0.24"/>` +
      `<circle cx="40" cy="38" r="18" fill="url(#${p}-sun)"/>` +
      `<path d="M31 27c4-3 10-4 14-1" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" opacity="0.62"/>` +
      `<rect x="37" y="9" width="6" height="9" rx="3" fill="url(#${p}-sun)"/>` +
      `<rect x="15" y="18" width="6" height="9" rx="3" transform="rotate(-45 18 22.5)" fill="url(#${p}-sun)"/>` +
      `<rect x="59" y="18" width="6" height="9" rx="3" transform="rotate(45 62 22.5)" fill="url(#${p}-sun)"/>` +
      `<path d="M18 60h44a10.5 10.5 0 0 0-2-20 13.5 13.5 0 0 0-25.5-2A11.5 11.5 0 0 0 18 60Z" transform="translate(3,5)" fill="#090d16" opacity="0.26"/>` +
      `<path d="M18 60h44a10.5 10.5 0 0 0-2-20 13.5 13.5 0 0 0-25.5-2A11.5 11.5 0 0 0 18 60Z" fill="url(#${p}-cloud)"/>` +
      `<path d="M26 45c4-3.2 9.5-3.2 13.5 0" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" opacity="0.88"/>`,
  },
  weekendWarrior: {
    topColor: '#fca5a5',
    midColor: '#ef4444',
    deepColor: '#b91c1c',
    defs: (p) =>
      linearGrad(`${p}-shield`, '#fda4af', '#ef4444', '#991b1b') +
      linearGrad(`${p}-rim`, '#fef3c7', '#f59e0b', '#b45309') +
      sphereGrad(`${p}-chk`, '#ffffff', '#fef3c7', '#fde68a'),
    markup: (p) =>
      `<path d="M40 12l24 9v17c0 16-10 26-24 31-14-5-24-15-24-31V21l24-9Z" transform="translate(3,5)" fill="#090d16" opacity="0.28"/>` +
      `<path d="M40 12l24 9v17c0 16-10 26-24 31-14-5-24-15-24-31V21l24-9Z" fill="url(#${p}-rim)"/>` +
      `<path d="M40 17l19 7v14c0 13-8 21-19 25-11-4-19-12-19-25V24l19-7Z" fill="url(#${p}-shield)"/>` +
      `<path d="M25 27c5-2 10-4 15-6" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" opacity="0.5"/>` +
      `<path d="M30 41l7 7 14-15" fill="none" stroke="#090d16" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.22" transform="translate(1,2)"/>` +
      `<path d="M30 41l7 7 14-15" fill="none" stroke="url(#${p}-chk)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  marathoner: {
    topColor: '#fdba74',
    midColor: '#f97316',
    deepColor: '#c2410c',
    defs: (p) =>
      sphereGrad(`${p}-outer`, '#fed7aa', '#f97316', '#9a3412') +
      sphereGrad(`${p}-inner`, '#fef9c3', '#facc15', '#ea580c'),
    markup: (p) =>
      `<path d="M42 11c2 11-8 16-8 26 0 4 3 7 7 7 5 0 8-5 7-11 8 5 13 13 13 22a21 21 0 0 1-42 0c0-15 11-26 23-44Z" transform="translate(3,5)" fill="#090d16" opacity="0.28"/>` +
      `<path d="M42 11c2 11-8 16-8 26 0 4 3 7 7 7 5 0 8-5 7-11 8 5 13 13 13 22a21 21 0 0 1-42 0c0-15 11-26 23-44Z" fill="url(#${p}-outer)"/>` +
      `<path d="M41 37c5 5 9 10 9 17a10 10 0 0 1-20 0c0-6 5-12 11-17Z" fill="url(#${p}-inner)"/>` +
      `<path d="M27 42c-1 6 0 12 3 16" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.5"/>` +
      `<ellipse cx="38" cy="49" rx="2.4" ry="4.5" transform="rotate(-15 38 49)" fill="#ffffff" opacity="0.65"/>`,
  },
  sprinter: {
    topColor: '#fde047',
    midColor: '#eab308',
    deepColor: '#a16207',
    defs: (p) =>
      linearGrad(`${p}-bolt`, '#fef08a', '#f59e0b', '#b45309'),
    markup: (p) =>
      `<path d="M45 12L21 43h17l-5 25 26-34H42l3-22Z" transform="translate(3,5)" fill="#090d16" opacity="0.28"/>` +
      `<path d="M45 12L21 43h17l-5 25 26-34H42l3-22Z" fill="url(#${p}-bolt)" stroke="url(#${p}-bolt)" stroke-width="8" stroke-linejoin="round"/>` +
      `<path d="M41 19L28 36" fill="none" stroke="#ffffff" stroke-width="3.6" stroke-linecap="round" opacity="0.72"/>`,
  },
  polyglot: {
    topColor: '#5eead4',
    midColor: '#14b8a6',
    deepColor: '#0f766e',
    defs: (p) =>
      linearGrad(`${p}-left`, '#99f6e4', '#14b8a6', '#0f766e') +
      linearGrad(`${p}-mid`, '#fef08a', '#f59e0b', '#b45309') +
      linearGrad(`${p}-right`, '#bae6fd', '#38bdf8', '#0369a1'),
    markup: (p) =>
      `<g transform="translate(2,4)" opacity="0.25" fill="none" stroke="#090d16" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M26 27L13 40l13 13"/><path d="M45 20l-10 40"/><path d="M54 27l13 13-13 13"/></g>` +
      `<path d="M26 27L13 40l13 13" fill="none" stroke="url(#${p}-left)" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M45 20l-10 40" fill="none" stroke="url(#${p}-mid)" stroke-width="8" stroke-linecap="round"/>` +
      `<path d="M54 27l13 13-13 13" fill="none" stroke="url(#${p}-right)" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M23 29l-7 7M44 23l-3 12M56 29l7 7" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.65"/>`,
  },
  omniglot: {
    topColor: '#7dd3fc',
    midColor: '#0ea5e9',
    deepColor: '#0369a1',
    defs: (p) =>
      sphereGrad(`${p}-sea`, '#bae6fd', '#0ea5e9', '#075985') +
      sphereGrad(`${p}-land`, '#a7f3d0', '#10b981', '#047857'),
    markup: (p) =>
      `<circle cx="40" cy="40" r="26" transform="translate(3,5)" fill="#090d16" opacity="0.28"/>` +
      `<circle cx="40" cy="40" r="26" fill="url(#${p}-sea)"/>` +
      `<path d="M22 28c7 1 11 7 8 13-2 4-8 4-11 9a26 26 0 0 1 3-22Z" fill="url(#${p}-land)"/>` +
      `<path d="M48 18c8 4 14 11 16 20-5 2-11-1-13-6-2-5 0-9-3-14Z" fill="url(#${p}-land)"/>` +
      `<path d="M44 51c6-2 12 0 15 5a26 26 0 0 1-19 10c1-6 1-11 4-15Z" fill="url(#${p}-land)"/>` +
      `<ellipse cx="30" cy="27" rx="8" ry="4.2" transform="rotate(-32 30 27)" fill="#ffffff" opacity="0.52"/>`,
  },
  wordsmith: {
    topColor: '#93c5fd',
    midColor: '#3b82f6',
    deepColor: '#1d4ed8',
    defs: (p) =>
      linearGrad(`${p}-page`, '#ffffff', '#e2ecf8', '#a3b9d4') +
      linearGrad(`${p}-pen`, '#bae6fd', '#0284c7', '#1e3a8a'),
    markup: (p) =>
      `<rect x="14" y="14" width="43" height="51" rx="12" transform="translate(3,5)" fill="#090d16" opacity="0.26"/>` +
      `<rect x="14" y="14" width="43" height="51" rx="12" fill="url(#${p}-page)"/>` +
      `<rect x="22" y="25" width="24" height="5.5" rx="2.75" fill="#64748b"/>` +
      `<rect x="22" y="36" width="20" height="5.5" rx="2.75" fill="#94a3b8"/>` +
      `<rect x="22" y="47" width="16" height="5.5" rx="2.75" fill="#94a3b8"/>` +
      `<path d="M42 44l23-26c6 7 3 20-8 28l-15 8Z" transform="translate(2,4)" fill="#090d16" opacity="0.26"/>` +
      `<path d="M42 44l23-26c6 7 3 20-8 28l-15 8Z" fill="url(#${p}-pen)"/>` +
      `<path d="M46 44l16-19" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity="0.68"/>`,
  },
  codeDiet: {
    topColor: '#86efac',
    midColor: '#22c55e',
    deepColor: '#15803d',
    defs: (p) => sphereGrad(`${p}-leaf`, '#bbf7d0', '#22c55e', '#15803d'),
    markup: (p) =>
      `<path d="M62 17C38 17 20 29 17 56l-2 9 9-2C51 60 62 42 62 17Z" transform="translate(3,5)" fill="#090d16" opacity="0.28"/>` +
      `<path d="M62 17C38 17 20 29 17 56l-2 9 9-2C51 60 62 42 62 17Z" fill="url(#${p}-leaf)"/>` +
      `<path d="M22 58c10-12 22-23 34-34" fill="none" stroke="#dcfce7" stroke-width="3.6" stroke-linecap="round" opacity="0.85"/>` +
      `<path d="M35 45l-3.5-10M44 36l-3-9M39 42l10 3.2M48 33l8.5 2.5" fill="none" stroke="#dcfce7" stroke-width="2.4" stroke-linecap="round" opacity="0.72"/>` +
      `<path d="M31 28c7-4 14-6 21-6" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.52"/>`,
  },
  mergeMaster: {
    topColor: '#7dd3fc',
    midColor: '#38bdf8',
    deepColor: '#0369a1',
    defs: (p) =>
      linearGrad(`${p}-stem`, '#bae6fd', '#38bdf8', '#0369a1') +
      sphereGrad(`${p}-n1`, '#fef08a', '#f59e0b', '#b45309') +
      sphereGrad(`${p}-n2`, '#a7f3d0', '#10b981', '#047857') +
      sphereGrad(`${p}-n3`, '#bae6fd', '#38bdf8', '#0369a1'),
    markup: (p) =>
      `<g transform="translate(2,4)" opacity="0.25" fill="none" stroke="#090d16" stroke-width="8" stroke-linecap="round"><path d="M26 22v36"/><path d="M26 30c0 12 10 22 28 22"/></g>` +
      `<path d="M26 22v36" fill="none" stroke="url(#${p}-stem)" stroke-width="8" stroke-linecap="round"/>` +
      `<path d="M26 30c0 12 10 22 28 22" fill="none" stroke="url(#${p}-stem)" stroke-width="8" stroke-linecap="round"/>` +
      `<circle cx="26" cy="21" r="9.5" fill="url(#${p}-n1)"/>` +
      `<circle cx="26" cy="59" r="9.5" fill="url(#${p}-n3)"/>` +
      `<circle cx="55" cy="52" r="9.5" fill="url(#${p}-n2)"/>` +
      `<circle cx="23" cy="18" r="2.6" fill="#ffffff" opacity="0.72"/>` +
      `<circle cx="23" cy="56" r="2.6" fill="#ffffff" opacity="0.72"/>` +
      `<circle cx="52" cy="49" r="2.6" fill="#ffffff" opacity="0.72"/>`,
  },
  hawkEye: {
    topColor: '#5eead4',
    midColor: '#14b8a6',
    deepColor: '#0f766e',
    defs: (p) =>
      linearGrad(`${p}-rim`, '#99f6e4', '#0d9488', '#134e4a') +
      linearGrad(`${p}-sclera`, '#ffffff', '#e2ecf8', '#9eb6cf') +
      sphereGrad(`${p}-iris`, '#99f6e4', '#14b8a6', '#115e59'),
    markup: (p) =>
      `<path d="M8 40C17 23 28 16 40 16s23 7 32 24c-9 17-20 24-32 24S17 57 8 40Z" transform="translate(3,5)" fill="#090d16" opacity="0.28"/>` +
      `<path d="M8 40C17 23 28 16 40 16s23 7 32 24c-9 17-20 24-32 24S17 57 8 40Z" fill="url(#${p}-rim)"/>` +
      `<path d="M13 40C20 27 29 21 40 21s20 6 27 19c-7 13-16 19-27 19s-20-6-27-19Z" fill="url(#${p}-sclera)"/>` +
      `<circle cx="40" cy="40" r="14" fill="url(#${p}-iris)"/>` +
      `<circle cx="40" cy="40" r="7" fill="#0f172a"/>` +
      `<circle cx="43.5" cy="36" r="3.4" fill="#ffffff" opacity="0.92"/>` +
      `<circle cx="36.5" cy="43.5" r="1.4" fill="#ffffff" opacity="0.62"/>`,
  },
  bugHunter: {
    topColor: '#fda4af',
    midColor: '#f43f5e',
    deepColor: '#be123c',
    defs: (p) =>
      sphereGrad(`${p}-shell`, '#fda4af', '#ef4444', '#991b1b') +
      sphereGrad(`${p}-head`, '#64748b', '#1e293b', '#090d16'),
    markup: (p) =>
      `<ellipse cx="40" cy="45" rx="21" ry="22" transform="translate(3,5)" fill="#090d16" opacity="0.28"/>` +
      `<circle cx="40" cy="22" r="11" fill="url(#${p}-head)"/>` +
      `<path d="M34 14l-5-5M46 14l5-5" stroke="#475569" stroke-width="3" stroke-linecap="round"/>` +
      `<circle cx="28" cy="8.5" r="2.6" fill="#94a3b8"/><circle cx="52" cy="8.5" r="2.6" fill="#94a3b8"/>` +
      `<ellipse cx="40" cy="45" rx="21" ry="22" fill="url(#${p}-shell)"/>` +
      `<path d="M40 24v43" stroke="#0f172a" stroke-width="2.8" opacity="0.65"/>` +
      `<circle cx="30" cy="39" r="3.8" fill="#1e293b"/><circle cx="50" cy="39" r="3.8" fill="#1e293b"/>` +
      `<circle cx="32" cy="52" r="3.4" fill="#1e293b"/><circle cx="48" cy="52" r="3.4" fill="#1e293b"/>` +
      `<ellipse cx="29" cy="32" rx="4.5" ry="2.4" transform="rotate(-35 29 32)" fill="#ffffff" opacity="0.62"/>`,
  },
  necromancer: {
    topColor: '#fcd34d',
    midColor: '#f59e0b',
    deepColor: '#b45309',
    defs: (p) =>
      linearGrad(`${p}-cap`, '#fef3c7', '#f59e0b', '#92400e') +
      linearGrad(`${p}-glass`, '#f0f9ff', '#bae6fd', '#0284c7') +
      sphereGrad(`${p}-sand`, '#fef9c3', '#facc15', '#d97706') +
      linearGrad(`${p}-stream`, '#fef9c3', '#fbbf24', '#f59e0b'),
    markup: (p) =>
      `<g transform="translate(3,5)" opacity="0.26" fill="#090d16">` +
      `<rect x="17" y="10" width="46" height="8.5" rx="4.25"/>` +
      `<rect x="17" y="61.5" width="46" height="8.5" rx="4.25"/>` +
      `<path d="M23 19.5h34c0 10.5-10.5 16.5-14.5 19.5-.8.6-.8 1.4 0 2 4 3 14.5 9 14.5 19.5H23c0-10.5 10.5-16.5 14.5-19.5.8-.6.8-1.4 0-2C33.5 36 23 30 23 19.5Z"/>` +
      `</g>` +
      `<path d="M23 19.5h34c0 10.5-10.5 16.5-14.5 19.5-.8.6-.8 1.4 0 2 4 3 14.5 9 14.5 19.5H23c0-10.5 10.5-16.5 14.5-19.5.8-.6.8-1.4 0-2C33.5 36 23 30 23 19.5Z" fill="url(#${p}-glass)" stroke="#e0f2fe" stroke-width="1.2" stroke-opacity="0.72"/>` +
      `<path d="M40 19.5h17c0 10.5-10.5 16.5-14.5 19.5-.8.6-.8 1.4 0 2 4 3 14.5 9 14.5 19.5H40Z" fill="#0369a1" opacity="0.14"/>` +
      `<path d="M27.8 25.5Q40 28.8 52.2 25.5C50.6 32.8 44.5 36.8 41.3 40H38.7C35.5 36.8 29.4 32.8 27.8 25.5Z" fill="url(#${p}-sand)"/>` +
      `<ellipse cx="40" cy="26.4" rx="8.8" ry="1.8" fill="#d97706" opacity="0.32"/>` +
      `<path d="M38.9 39h2.2l.4 10.6h-3Z" fill="url(#${p}-stream)"/>` +
      `<circle cx="38.2" cy="44.8" r="0.9" fill="#fef9c3" opacity="0.9"/>` +
      `<circle cx="41.8" cy="46.8" r="0.85" fill="#fef08a" opacity="0.85"/>` +
      `<path d="M25.2 59.5C28.4 53.6 35.4 48.2 40 47.4C44.6 48.2 51.6 53.6 54.8 59.5Z" fill="url(#${p}-sand)"/>` +
      `<path d="M40 47.4C44.6 48.2 51.6 53.6 54.8 59.5H40Z" fill="#b45309" opacity="0.24"/>` +
      `<ellipse cx="40" cy="48.4" rx="2.8" ry="1.1" fill="#fef9c3" opacity="0.85"/>` +
      `<path d="M26.6 22.8c.6 6.2 4 11.2 8.8 14.4" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" opacity="0.72"/>` +
      `<path d="M34.6 43.4c-5 3.4-7.8 8-8 13.4" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.62"/>` +
      `<rect x="21" y="17.2" width="38" height="3.8" rx="1.9" fill="url(#${p}-cap)"/>` +
      `<rect x="17" y="10" width="46" height="8.5" rx="4.25" fill="url(#${p}-cap)"/>` +
      `<rect x="21" y="59" width="38" height="3.8" rx="1.9" fill="url(#${p}-cap)"/>` +
      `<rect x="17" y="61.5" width="46" height="8.5" rx="4.25" fill="url(#${p}-cap)"/>` +
      `<path d="M22.5 13h22M22.5 64.5h22" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round" opacity="0.7"/>`,
  },
  teamPlayer: {
    topColor: '#93c5fd',
    midColor: '#3b82f6',
    deepColor: '#1d4ed8',
    defs: (p) =>
      sphereGrad(`${p}-a`, '#fda4af', '#fb7185', '#be123c') +
      sphereGrad(`${p}-b`, '#a7f3d0', '#34d399', '#047857') +
      sphereGrad(`${p}-c`, '#bae6fd', '#38bdf8', '#0369a1'),
    markup: (p) =>
      `<g transform="translate(2,4)" opacity="0.24" fill="#090d16"><circle cx="22" cy="31" r="9"/><path d="M10 56c0-9 5-14 12-14s12 5 12 14Z"/><circle cx="58" cy="31" r="9"/><path d="M46 56c0-9 5-14 12-14s12 5 12 14Z"/></g>` +
      `<circle cx="22" cy="31" r="9" fill="url(#${p}-a)"/><path d="M10 56c0-9 5-14 12-14s12 5 12 14Z" fill="url(#${p}-a)"/>` +
      `<circle cx="58" cy="31" r="9" fill="url(#${p}-b)"/><path d="M46 56c0-9 5-14 12-14s12 5 12 14Z" fill="url(#${p}-b)"/>` +
      `<circle cx="40" cy="28" r="11.5" transform="translate(2,3)" fill="#090d16" opacity="0.24"/>` +
      `<path d="M23 62c0-11 7-17 17-17s17 6 17 17Z" transform="translate(2,3)" fill="#090d16" opacity="0.24"/>` +
      `<circle cx="40" cy="28" r="11.5" fill="url(#${p}-c)"/>` +
      `<path d="M23 62c0-11 7-17 17-17s17 6 17 17Z" fill="url(#${p}-c)"/>` +
      `<circle cx="36" cy="24" r="3" fill="#ffffff" opacity="0.65"/>`,
  },
  explorer: {
    topColor: '#6ee7b7',
    midColor: '#10b981',
    deepColor: '#047857',
    defs: (p) =>
      sphereGrad(`${p}-ring`, '#fef3c7', '#f59e0b', '#92400e') +
      sphereGrad(`${p}-dial`, '#ffffff', '#e2e8f0', '#94a3b8') +
      linearGrad(`${p}-n`, '#fda4af', '#ef4444', '#991b1b') +
      linearGrad(`${p}-s`, '#bae6fd', '#38bdf8', '#0369a1'),
    markup: (p) =>
      `<circle cx="40" cy="40" r="27" transform="translate(3,5)" fill="#090d16" opacity="0.28"/>` +
      `<circle cx="40" cy="40" r="27" fill="url(#${p}-ring)"/>` +
      `<circle cx="40" cy="40" r="20.5" fill="url(#${p}-dial)"/>` +
      `<polygon points="40,21 47,40 40,59 33,40" transform="translate(2,3)" fill="#090d16" opacity="0.2"/>` +
      `<polygon points="40,21 46.5,40 33.5,40" fill="url(#${p}-n)"/>` +
      `<polygon points="40,59 46.5,40 33.5,40" fill="url(#${p}-s)"/>` +
      `<circle cx="40" cy="40" r="4.5" fill="url(#${p}-ring)"/>` +
      `<circle cx="38.8" cy="38.8" r="1.4" fill="#ffffff" opacity="0.8"/>`,
  },
  starMagnet: {
    topColor: '#fde047',
    midColor: '#f59e0b',
    deepColor: '#b45309',
    defs: (p) =>
      sphereGrad(`${p}-star`, '#fef9c3', '#facc15', '#b45309'),
    markup: (p) =>
      `<path d="M40 12l8.5 17.5 19.3 2.8-14 13.6 3.3 19.2L40 56l-17.1 9.1 3.3-19.2-14-13.6 19.3-2.8L40 12Z" transform="translate(3,5)" fill="#090d16" opacity="0.28"/>` +
      `<path d="M40 12l8.5 17.5 19.3 2.8-14 13.6 3.3 19.2L40 56l-17.1 9.1 3.3-19.2-14-13.6 19.3-2.8L40 12Z" fill="url(#${p}-star)" stroke="url(#${p}-star)" stroke-width="5" stroke-linejoin="round"/>` +
      `<ellipse cx="35" cy="30" rx="5.5" ry="2.8" transform="rotate(-35 35 30)" fill="#ffffff" opacity="0.68"/>`,
  },
  trendSetter: {
    topColor: '#f9a8d4',
    midColor: '#ec4899',
    deepColor: '#be185d',
    defs: (p) =>
      linearGrad(`${p}-b1`, '#99f6e4', '#14b8a6', '#0f766e') +
      linearGrad(`${p}-b2`, '#bae6fd', '#38bdf8', '#0369a1') +
      linearGrad(`${p}-b3`, '#fef08a', '#f59e0b', '#b45309') +
      linearGrad(`${p}-arr`, '#fbcfe8', '#f43f5e', '#be123c'),
    markup: (p) =>
      `<g transform="translate(2.5,4.5)" opacity="0.25" fill="#090d16">` +
      `<rect x="12" y="48" width="14" height="18" rx="5"/>` +
      `<rect x="33" y="38" width="14" height="28" rx="5"/>` +
      `<rect x="54" y="28" width="14" height="38" rx="5"/>` +
      `</g>` +
      `<rect x="12" y="48" width="14" height="18" rx="5" fill="url(#${p}-b1)"/>` +
      `<rect x="33" y="38" width="14" height="28" rx="5" fill="url(#${p}-b2)"/>` +
      `<rect x="54" y="28" width="14" height="38" rx="5" fill="url(#${p}-b3)"/>` +
      `<path d="M16 51.5v7M37 41.5v11M58 31.5v15" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.52"/>` +
      `<g transform="translate(2,4)" opacity="0.24">` +
      `<path d="M13 38C28 36 42 29 57 16" fill="none" stroke="#090d16" stroke-width="6.4" stroke-linecap="round"/>` +
      `<g transform="translate(57,16) rotate(-41)"><path d="M-2.5-7.4L10.8 0L-2.5 7.4Q0 0-2.5-7.4Z" fill="#090d16" stroke="#090d16" stroke-width="2.4" stroke-linejoin="round"/></g>` +
      `</g>` +
      `<path d="M13 38C28 36 42 29 57 16" fill="none" stroke="url(#${p}-arr)" stroke-width="6.4" stroke-linecap="round"/>` +
      `<g transform="translate(57,16) rotate(-41)">` +
      `<path d="M-2.5-7.4L10.8 0L-2.5 7.4Q0 0-2.5-7.4Z" fill="url(#${p}-arr)" stroke="url(#${p}-arr)" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<path d="M-0.4-3.6L6.4-0.3" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>` +
      `</g>` +
      `<path d="M15.2 36.2C29.2 34.2 42.4 27.6 55.2 15.6" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.65"/>`,
  },
  socialButterfly: {
    topColor: '#fda4af',
    midColor: '#fb7185',
    deepColor: '#be123c',
    defs: (p) =>
      sphereGrad(`${p}-w1`, '#fecdd3', '#fb7185', '#be123c') +
      sphereGrad(`${p}-w2`, '#fed7aa', '#fb923c', '#c2410c') +
      linearGrad(`${p}-body`, '#64748b', '#334155', '#0f172a'),
    markup: (p) =>
      `<g transform="translate(3,5)" opacity="0.26" fill="#090d16"><ellipse cx="24" cy="31" rx="15" ry="13"/><ellipse cx="56" cy="31" rx="15" ry="13"/><ellipse cx="27" cy="49" rx="11" ry="10"/><ellipse cx="53" cy="49" rx="11" ry="10"/></g>` +
      `<ellipse cx="24" cy="31" rx="15" ry="13" fill="url(#${p}-w1)"/>` +
      `<ellipse cx="56" cy="31" rx="15" ry="13" fill="url(#${p}-w1)"/>` +
      `<ellipse cx="27" cy="49" rx="11" ry="10" fill="url(#${p}-w2)"/>` +
      `<ellipse cx="53" cy="49" rx="11" ry="10" fill="url(#${p}-w2)"/>` +
      `<circle cx="21" cy="28" r="4.5" fill="#ffffff" opacity="0.5"/>` +
      `<circle cx="54" cy="28" r="4.5" fill="#ffffff" opacity="0.45"/>` +
      `<rect x="35" y="19" width="10" height="42" rx="5" fill="url(#${p}-body)"/>` +
      `<path d="M38 24v10" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.5"/>`,
  },
  soloArtist: {
    topColor: '#cbd5e1',
    midColor: '#94a3b8',
    deepColor: '#475569',
    defs: (p) =>
      linearGrad(`${p}-m1`, '#cbd5e1', '#64748b', '#1e293b') +
      linearGrad(`${p}-m2`, '#ffffff', '#e0f2fe', '#93c5fd') +
      linearGrad(`${p}-cr`, '#fef9c3', '#f59e0b', '#b45309') +
      sphereGrad(`${p}-orb`, '#fef9c3', '#facc15', '#b45309') +
      sphereGrad(`${p}-gem`, '#fda4af', '#f43f5e', '#9f1239'),
    markup: (p) =>
      `<path d="M11 63L23 44.5c1.5-2.3 3.9-2.3 5.4 0l2.1 3.1L37.6 29.8c1.1-2.7 3.7-2.7 4.8 0l7.1 17.8 2.1-3.1c1.5-2.3 3.9-2.3 5.4 0L69 63c1 1.6-.1 3-2 3H13c-1.9 0-3-1.4-2-3Z" transform="translate(3,5)" fill="#090d16" opacity="0.28"/>` +
      `<path d="M11 63L23 44.5c1.5-2.3 3.9-2.3 5.4 0l2.1 3.1L37.6 29.8c1.1-2.7 3.7-2.7 4.8 0l7.1 17.8 2.1-3.1c1.5-2.3 3.9-2.3 5.4 0L69 63c1 1.6-.1 3-2 3H13c-1.9 0-3-1.4-2-3Z" fill="url(#${p}-m1)"/>` +
      `<path d="M40 28c1.1 0 1.9.7 2.4 1.8l7.1 17.8 2.1-3.1c1.5-2.3 3.9-2.3 5.4 0L69 63c1 1.6-.1 3-2 3H43.5L40 28Z" fill="#0f172a" opacity="0.34"/>` +
      `<path d="M33.2 40.6l4.4-10.8c1.1-2.7 3.7-2.7 4.8 0l4.4 10.8-3.4-2.2-3.4 3.2-3.4-3.2Z" fill="url(#${p}-m2)"/>` +
      `<path d="M40 28c1.1 0 1.9.7 2.4 1.8l4.4 10.8-3.4-2.2-3.4 3.2Z" fill="#64748b" opacity="0.2"/>` +
      `<path d="M23.5 48.5L16.5 60" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.35"/>` +
      `<g transform="translate(1.8,2.8)" opacity="0.22" fill="#090d16">` +
      `<path d="M30.5 21.8Q40 23.6 49.5 21.8L51.2 12.6L44.8 16.6L40 10.6L35.2 16.6L28.8 12.6Z" stroke="#090d16" stroke-width="2" stroke-linejoin="round"/>` +
      `</g>` +
      `<path d="M30.5 21.8Q40 23.6 49.5 21.8L51.2 12.6L44.8 16.6L40 10.6L35.2 16.6L28.8 12.6Z" fill="url(#${p}-cr)" stroke="url(#${p}-cr)" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M30.8 20.4Q40 22.1 49.2 20.4" fill="none" stroke="#92400e" stroke-width="1.8" stroke-linecap="round" opacity="0.5"/>` +
      `<circle cx="28.6" cy="11.8" r="1.9" fill="url(#${p}-orb)"/>` +
      `<circle cx="40" cy="9.6" r="2.3" fill="url(#${p}-orb)"/>` +
      `<circle cx="51.4" cy="11.8" r="1.9" fill="url(#${p}-orb)"/>` +
      `<circle cx="40" cy="18.3" r="1.7" fill="url(#${p}-gem)"/>` +
      `<circle cx="39.5" cy="17.8" r="0.6" fill="#ffffff" opacity="0.85"/>`,
  },
  archivist: {
    topColor: '#fcd34d',
    midColor: '#d97706',
    deepColor: '#92400e',
    defs: (p) =>
      linearGrad(`${p}-box`, '#fde68a', '#d97706', '#78350f') +
      linearGrad(`${p}-lid`, '#fef3c7', '#f59e0b', '#b45309') +
      linearGrad(`${p}-tag`, '#ffffff', '#f8fafc', '#cbd5e1'),
    markup: (p) =>
      `<g transform="translate(3,5)" opacity="0.28" fill="#090d16"><rect x="16" y="28" width="48" height="36" rx="10"/><rect x="12" y="17" width="56" height="15" rx="7"/></g>` +
      `<rect x="16" y="28" width="48" height="36" rx="10" fill="url(#${p}-box)"/>` +
      `<rect x="12" y="17" width="56" height="15" rx="7" fill="url(#${p}-lid)"/>` +
      `<path d="M20 21h28" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity="0.65"/>` +
      `<rect x="28" y="40" width="24" height="11" rx="5.5" fill="url(#${p}-tag)"/>` +
      `<rect x="33" y="44" width="14" height="3" rx="1.5" fill="#92400e" opacity="0.55"/>`,
  },
  githubVeteran: {
    topColor: '#fcd34d',
    midColor: '#d97706',
    deepColor: '#78350f',
    defs: (p) =>
      linearGrad(`${p}-rib`, '#fca5a5', '#e11d48', '#881337') +
      sphereGrad(`${p}-med`, '#fef08a', '#f59e0b', '#92400e') +
      sphereGrad(`${p}-in`, '#fde68a', '#d97706', '#78350f'),
    markup: (p) =>
      `<path d="M26 44l-6 23 11-5 7 7 6-23ZM54 44l6 23-11-5-7 7-6-23Z" transform="translate(2,4)" fill="#090d16" opacity="0.24"/>` +
      `<path d="M26 44l-6 23 11-5 7 7 6-23Z" fill="url(#${p}-rib)"/>` +
      `<path d="M54 44l6 23-11-5-7 7-6-23Z" fill="url(#${p}-rib)"/>` +
      `<circle cx="40" cy="33" r="22" transform="translate(3,5)" fill="#090d16" opacity="0.28"/>` +
      `<circle cx="40" cy="33" r="22" fill="url(#${p}-med)"/>` +
      `<circle cx="40" cy="33" r="16" fill="url(#${p}-in)"/>` +
      `<polygon points="40,21 43.2,28.2 51,29 45.2,34.2 46.8,42 40,38 33.2,42 34.8,34.2 29,29 36.8,28.2" fill="#fffbeb"/>` +
      `<path d="M25 22c4-5 11-8 18-7" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity="0.58"/>`,
  },
  prolificBuilder: {
    topColor: '#5eead4',
    midColor: '#14b8a6',
    deepColor: '#0f766e',
    defs: (p) =>
      linearGrad(`${p}-b1`, '#fde68a', '#f59e0b', '#b45309') +
      linearGrad(`${p}-b2`, '#93c5fd', '#3b82f6', '#1d4ed8') +
      linearGrad(`${p}-b3`, '#6ee7b7', '#10b981', '#047857'),
    markup: (p) =>
      `<g transform="translate(3,5)" fill="#090d16" opacity="0.26"><rect x="13" y="42" width="25" height="22" rx="6"/><rect x="42" y="42" width="25" height="22" rx="6"/><rect x="27.5" y="16" width="25" height="22" rx="6"/></g>` +
      `<rect x="13" y="42" width="25" height="22" rx="6" fill="url(#${p}-b1)"/>` +
      `<rect x="42" y="42" width="25" height="22" rx="6" fill="url(#${p}-b2)"/>` +
      `<rect x="27.5" y="16" width="25" height="22" rx="6" fill="url(#${p}-b3)"/>` +
      `<rect x="32.5" y="12" width="6" height="5" rx="2" fill="#6ee7b7"/><rect x="41.5" y="12" width="6" height="5" rx="2" fill="#6ee7b7"/>` +
      `<path d="M32 21h14M18 47h13M47 47h13" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.6"/>`,
  },
  forkMagnet: {
    topColor: '#fda4af',
    midColor: '#ef4444',
    deepColor: '#991b1b',
    defs: (p) =>
      linearGrad(`${p}-mg`, '#fca5a5', '#ef4444', '#881337') +
      linearGrad(`${p}-mghi`, '#fecdd3', '#f43f5e', '#dc2626') +
      linearGrad(`${p}-tp`, '#ffffff', '#cbd5e1', '#64748b'),
    markup: (p) =>
      `<g transform="translate(3,5)" opacity="0.26" fill="#090d16">` +
      `<path d="M21.5 24V42a18.5 18.5 0 0 0 37 0V24" fill="none" stroke="#090d16" stroke-width="15.5" stroke-linecap="butt"/>` +
      `<rect x="13.75" y="13" width="15.5" height="13.5" rx="4"/>` +
      `<rect x="50.75" y="13" width="15.5" height="13.5" rx="4"/>` +
      `</g>` +
      `<path d="M21.5 24V42a18.5 18.5 0 0 0 37 0V24" fill="none" stroke="url(#${p}-mg)" stroke-width="15.5" stroke-linecap="butt"/>` +
      `<path d="M21 24.5V41.5a18.5 18.5 0 0 0 37 0V24.5" fill="none" stroke="url(#${p}-mghi)" stroke-width="9.5" stroke-linecap="butt" opacity="0.72"/>` +
      `<path d="M29.2 42a10.8 10.8 0 0 0 21.6 0" fill="none" stroke="#7f1d1d" stroke-width="2.2" opacity="0.32"/>` +
      `<path d="M17.2 29.5V42c0 9.6 5.2 16.8 13.8 19.6" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" opacity="0.58"/>` +
      `<path d="M51.5 59.5c5.4-3.4 9.2-9 10.2-16.2" fill="none" stroke="#fecdd3" stroke-width="2.1" stroke-linecap="round" opacity="0.38"/>` +
      `<rect x="13.75" y="25" width="15.5" height="2" fill="#7f1d1d" opacity="0.4"/>` +
      `<rect x="50.75" y="25" width="15.5" height="2" fill="#7f1d1d" opacity="0.4"/>` +
      `<path d="M13.75 17a4 4 0 0 1 4-4h7.5a4 4 0 0 1 4 4v8.5h-15.5Z" fill="url(#${p}-tp)"/>` +
      `<path d="M50.75 17a4 4 0 0 1 4-4h7.5a4 4 0 0 1 4 4v8.5h-15.5Z" fill="url(#${p}-tp)"/>` +
      `<path d="M17.2 15.8h8.6M54.2 15.8h8.6" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.88"/>` +
      `<path d="M16.4 17.5v5.2M53.4 17.5v5.2" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.52"/>`,
  },
  stargazer: {
    topColor: '#93c5fd',
    midColor: '#6366f1',
    deepColor: '#312e81',
    defs: (p) =>
      `<linearGradient id="${p}-tb" x1="0%" y1="0%" x2="0%" y2="100%">` +
      `<stop offset="0%" stop-color="#c7d2fe"/>` +
      `<stop offset="46%" stop-color="#6366f1"/>` +
      `<stop offset="100%" stop-color="#1e1b4b"/>` +
      `</linearGradient>` +
      `<linearGradient id="${p}-br" x1="0%" y1="0%" x2="0%" y2="100%">` +
      `<stop offset="0%" stop-color="#fef9c3"/>` +
      `<stop offset="48%" stop-color="#f59e0b"/>` +
      `<stop offset="100%" stop-color="#78350f"/>` +
      `</linearGradient>` +
      linearGrad(`${p}-leg`, '#fde68a', '#d97706', '#78350f') +
      sphereGrad(`${p}-lens`, '#bae6fd', '#0284c7', '#1e3a8a') +
      sphereGrad(`${p}-st`, '#fef9c3', '#facc15', '#d97706'),
    markup: (p) =>
      `<g transform="translate(2.5,4.5)" opacity="0.24">` +
      `<path d="M31 48L20 67M33 48L44 67M32 48V65" stroke="#090d16" stroke-width="4.4" stroke-linecap="round"/>` +
      `<g transform="translate(32,46) rotate(-38)">` +
      `<rect x="-22" y="-4" width="12" height="8" rx="2" fill="#090d16"/>` +
      `<path d="M-12-5.4L9-7.4V7.4L-12 5.4Z" fill="#090d16"/>` +
      `<path d="M8.5-7.8L20.5-9.2V9.2L8.5 7.8Z" fill="#090d16"/>` +
      `</g>` +
      `</g>` +
      `<path d="M32 48V65" stroke="#78350f" stroke-width="3.6" stroke-linecap="round"/>` +
      `<path d="M31 48L20 67M33 48L44 67" stroke="url(#${p}-leg)" stroke-width="4.4" stroke-linecap="round"/>` +
      `<circle cx="32" cy="48" r="4.4" fill="url(#${p}-leg)"/>` +
      `<g transform="translate(32,46) rotate(-38)">` +
      `<rect x="-20" y="-3.3" width="9.5" height="6.6" rx="1.6" fill="url(#${p}-br)"/>` +
      `<rect x="-22.4" y="-4.3" width="4" height="8.6" rx="1.8" fill="#312e81"/>` +
      `<path d="M-12-5.4L9.2-7.3V7.3L-12 5.4Z" fill="url(#${p}-tb)"/>` +
      `<rect x="-2.8" y="-6.9" width="5.2" height="13.8" rx="1.8" fill="url(#${p}-br)"/>` +
      `<path d="M8.6-7.7L20.6-9.1V9.1L8.6 7.7Z" fill="url(#${p}-br)"/>` +
      `<ellipse cx="20.6" cy="0" rx="2.6" ry="8.4" fill="url(#${p}-lens)" stroke="#fde68a" stroke-width="1"/>` +
      `<path d="M19.8-5.4a5.5 5.5 0 0 1 1.4 3.4" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" opacity="0.82"/>` +
      `<path d="M-9.5-3.6L7.2-5.2M10.4-5.9L18.4-6.9" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round" opacity="0.66"/>` +
      `</g>` +
      `<polygon points="64.5,8.5 67.2,14.4 73.6,15.1 68.8,19.4 70.1,25.7 64.5,22.4 58.9,25.7 60.2,19.4 55.4,15.1 61.8,14.4" transform="translate(1.8,2.8)" fill="#090d16" opacity="0.2"/>` +
      `<polygon points="64.5,8.5 67.2,14.4 73.6,15.1 68.8,19.4 70.1,25.7 64.5,22.4 58.9,25.7 60.2,19.4 55.4,15.1 61.8,14.4" fill="url(#${p}-st)" stroke="url(#${p}-st)" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<circle cx="62.8" cy="15.2" r="1.8" fill="#ffffff" opacity="0.65"/>` +
      `<circle cx="48.5" cy="12.5" r="1.7" fill="#fef08a" opacity="0.88"/>` +
      `<circle cx="70.5" cy="31.5" r="1.4" fill="#e0f2fe" opacity="0.78"/>`,
  },
  stackSpecialist: {
    topColor: '#7dd3fc',
    midColor: '#0ea5e9',
    deepColor: '#0369a1',
    defs: (p) =>
      linearGrad(`${p}-dm`, '#bae6fd', '#0ea5e9', '#1d4ed8') +
      linearGrad(`${p}-f1`, '#e0f2fe', '#38bdf8', '#0284c7') +
      linearGrad(`${p}-f2`, '#7dd3fc', '#0284c7', '#1e3a8a'),
    markup: (p) =>
      `<polygon points="24,18 56,18 68,35 40,66 12,35" transform="translate(3,5)" fill="#090d16" opacity="0.28"/>` +
      `<polygon points="24,18 56,18 68,35 40,66 12,35" fill="url(#${p}-dm)" stroke="url(#${p}-dm)" stroke-width="3" stroke-linejoin="round"/>` +
      `<polygon points="24,18 56,18 48,35 32,35" fill="url(#${p}-f1)"/>` +
      `<polygon points="32,35 48,35 40,66" fill="url(#${p}-f2)"/>` +
      `<path d="M26 22h24" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" opacity="0.72"/>`,
  },
  liveShipper: {
    topColor: '#6ee7b7',
    midColor: '#10b981',
    deepColor: '#047857',
    defs: (p) =>
      linearGrad(`${p}-win`, '#ffffff', '#e2e8f0', '#94a3b8') +
      linearGrad(`${p}-bar`, '#34d399', '#059669', '#065f46') +
      sphereGrad(`${p}-dot`, '#bef264', '#22c55e', '#15803d'),
    markup: (p) =>
      `<rect x="12" y="18" width="56" height="44" rx="10" transform="translate(3,5)" fill="#090d16" opacity="0.26"/>` +
      `<rect x="12" y="18" width="56" height="44" rx="10" fill="url(#${p}-win)"/>` +
      `<path d="M12 28a10 10 0 0 1 10-10h36a10 10 0 0 1 10 10v4H12Z" fill="url(#${p}-bar)"/>` +
      `<circle cx="21" cy="25" r="2.6" fill="#fef08a"/><circle cx="29" cy="25" r="2.6" fill="#ffffff" opacity="0.8"/>` +
      `<circle cx="34" cy="46" r="8" fill="url(#${p}-dot)"/>` +
      `<path d="M47 41h13M47 48h10" stroke="#0f766e" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M28 41c2-3 5-4 8-3" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.75"/>`,
  },
  openSourceCitizen: {
    topColor: '#86efac',
    midColor: '#22c55e',
    deepColor: '#15803d',
    defs: (p) =>
      sphereGrad(`${p}-sl`, '#86efac', '#16a34a', '#14532d') +
      sphereGrad(`${p}-cr`, '#dcfce7', '#4ade80', '#15803d'),
    markup: (p) =>
      `<circle cx="40" cy="40" r="26" transform="translate(3,5)" fill="#090d16" opacity="0.26"/>` +
      `<path d="M40 12l6.5 4.8 8-.8 3.2 7.4 7.4 3.2-.8 8L69 41l-4.8 6.5.8 8-7.4 3.2-3.2 7.4-8-.8L40 70l-6.5-4.8-8 .8-3.2-7.4-7.4-3.2.8-8L11 41l4.8-6.5-.8-8 7.4-3.2 3.2-7.4 8 .8Z" fill="url(#${p}-sl)"/>` +
      `<circle cx="40" cy="41" r="18" fill="url(#${p}-cr)"/>` +
      `<path d="M31 41.5l6.5 6.5L50.5 34" fill="none" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  longTermMaintainer: {
    topColor: '#fde68a',
    midColor: '#f59e0b',
    deepColor: '#b45309',
    defs: (p) =>
      sphereGrad(`${p}-cs`, '#fef08a', '#f59e0b', '#92400e') +
      sphereGrad(`${p}-fc`, '#ffffff', '#f8fafc', '#cbd5e1'),
    markup: (p) =>
      `<circle cx="40" cy="44" r="23" transform="translate(3,5)" fill="#090d16" opacity="0.28"/>` +
      `<rect x="34" y="11" width="12" height="9" rx="4" fill="url(#${p}-cs)"/>` +
      `<circle cx="40" cy="44" r="23" fill="url(#${p}-cs)"/>` +
      `<circle cx="40" cy="44" r="17" fill="url(#${p}-fc)"/>` +
      `<path d="M40 44V32M40 44l9 5" fill="none" stroke="#0f172a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<circle cx="40" cy="44" r="3" fill="#d97706"/>` +
      `<path d="M24 32c3-5 9-8 15-8" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" opacity="0.65"/>`,
  },
  activeFleet: {
    topColor: '#7dd3fc',
    midColor: '#0284c7',
    deepColor: '#1e3a8a',
    defs: (p) =>
      linearGrad(`${p}-p1`, '#bae6fd', '#0ea5e9', '#1d4ed8') +
      linearGrad(`${p}-p2`, '#fde68a', '#fb923c', '#c2410c'),
    markup: (p) =>
      `<polygon points="14,44 66,18 48,62 36,48" transform="translate(3,5)" fill="#090d16" opacity="0.28"/>` +
      `<polygon points="14,44 66,18 48,62 36,48" fill="url(#${p}-p1)" stroke="url(#${p}-p1)" stroke-width="3" stroke-linejoin="round"/>` +
      `<polygon points="36,48 66,18 44,53" fill="#1e3a8a" opacity="0.32"/>` +
      `<polygon points="16,24 38,16 30,30" fill="url(#${p}-p2)" stroke="url(#${p}-p2)" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M24 41l28-14" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.72"/>`,
  },
  topicTagger: {
    topColor: '#c4b5fd',
    midColor: '#8b5cf6',
    deepColor: '#5b21b6',
    defs: (p) =>
      linearGrad(`${p}-tg`, '#ddd6fe', '#8b5cf6', '#4c1d95') +
      sphereGrad(`${p}-ey`, '#fef08a', '#f59e0b', '#b45309'),
    markup: (p) =>
      `<path d="M16 39L39 16h24v24L40 63a6 6 0 0 1-8.5 0L16 47.5a6 6 0 0 1 0-8.5Z" transform="translate(3,5)" fill="#090d16" opacity="0.28"/>` +
      `<path d="M16 39L39 16h24v24L40 63a6 6 0 0 1-8.5 0L16 47.5a6 6 0 0 1 0-8.5Z" fill="url(#${p}-tg)"/>` +
      `<circle cx="52" cy="27" r="4.8" fill="url(#${p}-ey)"/>` +
      `<path d="M31 39h14M28 47h14M36 33l-4 19M43 33l-4 19" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round"/>`,
  },
};
