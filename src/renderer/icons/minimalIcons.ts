export interface MinimalArtwork {
  accent: string;
  markup: string;
}

export const minimalIcons: Record<string, MinimalArtwork> = {
  nightOwl: {
    accent: '#f59e0b',
    markup:
      `<path d="M44 16A24 24 0 1 0 62 54A18 18 0 1 1 44 16Z" fill="var(--badge-text)"/>` +
      `<polygon points="56,18 58.8,24.4 65.8,25.2 60.5,29.8 62.1,36.6 56,33 49.9,36.6 51.5,29.8 46.2,25.2 53.2,24.4" fill="#f59e0b"/>`,
  },
  earlyBird: {
    accent: '#ea580c',
    markup:
      `<circle cx="40" cy="36" r="14" fill="#ea580c"/>` +
      `<path d="M16 58h48a10 10 0 0 0-2-19.8A13 13 0 0 0 36.5 36A11 11 0 0 0 16 58Z" fill="var(--badge-text)"/>` +
      `<rect x="24" y="51" width="32" height="2.5" rx="1.25" fill="var(--badge-bg)"/>`,
  },
  weekendWarrior: {
    accent: '#dc2626',
    markup:
      `<path d="M40 13l22 8v16c0 15-9 24.5-22 30-13-5.5-22-15-22-30V21Z" fill="var(--badge-text)"/>` +
      `<path d="M40 13l22 8v16c0 15-9 24.5-22 30Z" fill="#dc2626"/>` +
      `<path d="M30 41l7 7 14-15" fill="none" stroke="var(--badge-bg)" stroke-width="5" stroke-linecap="square"/>`,
  },
  marathoner: {
    accent: '#ea580c',
    markup:
      `<path d="M42 13c2 10.5-7 15.5-7 24.5 0 4 2.8 6.8 6.5 6.8 4.8 0 7.5-4.8 6.5-10.5 7.8 4.8 12 12.2 12 20.7A20 20 0 0 1 20 54.5C20 40 30.5 29.5 42 13Z" fill="var(--badge-text)"/>` +
      `<path d="M40.5 39c4.2 4.5 7.5 8.8 7.5 14.5a8 8 0 0 1-16 0c0-5.4 3.8-10.2 8.5-14.5Z" fill="#ea580c"/>`,
  },
  sprinter: {
    accent: '#eab308',
    markup:
      `<polygon points="46,12 21,43 38,43 42,36" fill="#eab308"/>` +
      `<polygon points="42,36 59,36 33,68 38,43" fill="var(--badge-text)"/>`,
  },
  polyglot: {
    accent: '#0d9488',
    markup:
      `<path d="M27 25L12 40l15 15l4.2-4.2L20.4 40l10.8-10.8Z" fill="var(--badge-text)"/>` +
      `<path d="M53 25l15 15l-15 15l-4.2-4.2L59.6 40L48.8 29.2Z" fill="var(--badge-text)"/>` +
      `<polygon points="43,19 49,19 37,61 31,61" fill="#0d9488"/>`,
  },
  omniglot: {
    accent: '#0284c7',
    markup:
      `<circle cx="40" cy="40" r="24" fill="var(--badge-text)"/>` +
      `<ellipse cx="40" cy="40" rx="11" ry="24" fill="none" stroke="var(--badge-bg)" stroke-width="2.6"/>` +
      `<line x1="15" y1="40" x2="65" y2="40" stroke="var(--badge-bg)" stroke-width="2.6"/>` +
      `<path d="M19 29c6.5 3.5 13.5 5 21 5s14.5-1.5 21-5M19 51c6.5-3.5 13.5-5 21-5s14.5 1.5 21 5" fill="none" stroke="var(--badge-bg)" stroke-width="2.2"/>` +
      `<circle cx="53" cy="27" r="5" fill="#0284c7"/>`,
  },
  wordsmith: {
    accent: '#2563eb',
    markup:
      `<path d="M16 15h30l10 10v40H16Z" fill="var(--badge-text)"/>` +
      `<path d="M46 15v10h10Z" fill="#2563eb"/>` +
      `<rect x="24" y="32" width="22" height="3.2" fill="var(--badge-bg)"/>` +
      `<rect x="24" y="41" width="18" height="3.2" fill="var(--badge-bg)"/>` +
      `<rect x="24" y="50" width="13" height="3.2" fill="var(--badge-bg)"/>` +
      `<polygon points="48,54 63,39 67,43 52,58 46,60" fill="#2563eb"/>`,
  },
  codeDiet: {
    accent: '#16a34a',
    markup:
      `<path d="M61 18C38 18 21 29.5 18 54.5L16 64l9.5-2C50.5 59 61 41.5 61 18Z" fill="var(--badge-text)"/>` +
      `<path d="M61 18L20 59l5.5 3C50.5 59 61 41.5 61 18Z" fill="#16a34a"/>` +
      `<path d="M21 59L56 24" stroke="var(--badge-bg)" stroke-width="3.2" stroke-linecap="round"/>`,
  },
  mergeMaster: {
    accent: '#0284c7',
    markup:
      `<rect x="23" y="21" width="5" height="38" fill="var(--badge-text)"/>` +
      `<path d="M25.5 29c0 12.5 9.5 22 27.5 22" fill="none" stroke="var(--badge-text)" stroke-width="5"/>` +
      `<circle cx="25.5" cy="20" r="8" fill="var(--badge-text)"/>` +
      `<circle cx="25.5" cy="20" r="3" fill="var(--badge-bg)"/>` +
      `<circle cx="25.5" cy="60" r="8" fill="var(--badge-text)"/>` +
      `<circle cx="25.5" cy="60" r="3" fill="var(--badge-bg)"/>` +
      `<circle cx="54.5" cy="51" r="8.5" fill="#0284c7"/>`,
  },
  hawkEye: {
    accent: '#0d9488',
    markup:
      `<path d="M10 40C18 25 28.5 19 40 19s22 6 30 21c-8 15-18.5 21-30 21S18 55 10 40Z" fill="var(--badge-text)"/>` +
      `<circle cx="40" cy="40" r="13.5" fill="var(--badge-bg)"/>` +
      `<circle cx="40" cy="40" r="8" fill="#0d9488"/>` +
      `<circle cx="40" cy="40" r="3.2" fill="var(--badge-text)"/>`,
  },
  bugHunter: {
    accent: '#e11d48',
    markup:
      `<path d="M22 36l-9-5M20 46h-10M23 56l-9 5M58 36l9-5M60 46h10M57 56l9 5" stroke="var(--badge-text)" stroke-width="3" stroke-linecap="square"/>` +
      `<path d="M35 20l-5-7M45 20l5-7" stroke="var(--badge-text)" stroke-width="3" stroke-linecap="square"/>` +
      `<circle cx="40" cy="24" r="9" fill="var(--badge-text)"/>` +
      `<ellipse cx="40" cy="46" rx="18" ry="19" fill="#e11d48"/>` +
      `<rect x="38.5" y="27" width="3" height="38" fill="var(--badge-bg)"/>` +
      `<circle cx="31.5" cy="40" r="3.2" fill="var(--badge-text)"/>` +
      `<circle cx="48.5" cy="40" r="3.2" fill="var(--badge-text)"/>` +
      `<circle cx="33" cy="52" r="2.8" fill="var(--badge-text)"/>` +
      `<circle cx="47" cy="52" r="2.8" fill="var(--badge-text)"/>`,
  },
  necromancer: {
    accent: '#d97706',
    markup:
      `<rect x="19" y="13" width="42" height="6.5" fill="var(--badge-text)"/>` +
      `<rect x="19" y="60.5" width="42" height="6.5" fill="var(--badge-text)"/>` +
      `<path d="M25 19.5h30c0 11-7.5 16.5-15 20.5 7.5 4 15 9.5 15 20.5H25c0-11 7.5-16.5 15-20.5-7.5-4-15-9.5-15-20.5Z" fill="none" stroke="var(--badge-text)" stroke-width="3.2" stroke-linejoin="miter"/>` +
      `<polygon points="31,25 49,25 40,35.5" fill="#d97706"/>` +
      `<polygon points="30,58 50,58 40,47.5" fill="#d97706"/>`,
  },
  teamPlayer: {
    accent: '#2563eb',
    markup:
      `<circle cx="21" cy="31" r="7.5" fill="var(--badge-text)" opacity="0.5"/>` +
      `<path d="M10 58c0-8.5 4.8-13.5 11-13.5s11 5 11 13.5Z" fill="var(--badge-text)" opacity="0.5"/>` +
      `<circle cx="59" cy="31" r="7.5" fill="var(--badge-text)" opacity="0.5"/>` +
      `<path d="M48 58c0-8.5 4.8-13.5 11-13.5s11 5 11 13.5Z" fill="var(--badge-text)" opacity="0.5"/>` +
      `<circle cx="40" cy="27" r="10" fill="#2563eb"/>` +
      `<path d="M23.5 62c0-10.8 7-16.8 16.5-16.8S56.5 51.2 56.5 62Z" fill="var(--badge-text)"/>`,
  },
  explorer: {
    accent: '#dc2626',
    markup:
      `<circle cx="40" cy="40" r="24" fill="none" stroke="var(--badge-text)" stroke-width="3.6"/>` +
      `<path d="M40 16v5M40 59v5M16 40h5M59 40h5" stroke="var(--badge-text)" stroke-width="2.6"/>` +
      `<polygon points="40,22 46.5,40 33.5,40" fill="#dc2626"/>` +
      `<polygon points="40,58 46.5,40 33.5,40" fill="var(--badge-text)"/>` +
      `<circle cx="40" cy="40" r="2.8" fill="var(--badge-bg)"/>`,
  },
  starMagnet: {
    accent: '#eab308',
    markup:
      `<polygon points="40,13 48.2,29.8 66.8,32.5 53.4,45.5 56.6,64 40,55.2 23.4,64 26.6,45.5 13.2,32.5 31.8,29.8" fill="var(--badge-text)"/>` +
      `<polygon points="40,13 40,55.2 56.6,64 53.4,45.5 66.8,32.5 48.2,29.8" fill="#eab308"/>`,
  },
  trendSetter: {
    accent: '#db2777',
    markup:
      `<rect x="15" y="46" width="12" height="18" fill="var(--badge-text)"/>` +
      `<rect x="34" y="35" width="12" height="29" fill="var(--badge-text)"/>` +
      `<rect x="53" y="25" width="12" height="39" fill="var(--badge-text)"/>` +
      `<path d="M16 34l17-12l10 6l19-14" fill="none" stroke="#db2777" stroke-width="4.5" stroke-linecap="square" stroke-linejoin="miter"/>` +
      `<path d="M52 14h10v10" fill="none" stroke="#db2777" stroke-width="4.5" stroke-linecap="square" stroke-linejoin="miter"/>`,
  },
  socialButterfly: {
    accent: '#e11d48',
    markup:
      `<path d="M37 38C31 20 14 15 11 26c-2.5 9.5 6 18 22 19Z" fill="var(--badge-text)"/>` +
      `<path d="M43 38c6-18 23-23 26-12c2.5 9.5-6 18-22 19Z" fill="var(--badge-text)"/>` +
      `<path d="M36 44c-14 0-22 7.5-17.5 15.5c4 6.5 14.5 3.5 18.5-8.5Z" fill="#e11d48"/>` +
      `<path d="M44 44c14 0 22 7.5 17.5 15.5c-4 6.5-14.5 3.5-18.5-8.5Z" fill="#e11d48"/>` +
      `<rect x="37" y="22" width="6" height="37" rx="3" fill="var(--badge-bg)"/>` +
      `<rect x="38.2" y="24" width="3.6" height="33" rx="1.8" fill="var(--badge-text)"/>`,
  },
  soloArtist: {
    accent: '#eab308',
    markup:
      `<polygon points="12,63 37,24 49,44 57,32 69,63" fill="var(--badge-text)"/>` +
      `<polygon points="28,38 37,24 45.5,38 41,41 37,37 33,41" fill="var(--badge-bg)"/>` +
      `<polygon points="25,21 27,11 33.5,16.5 38.5,10 43.5,16.5 50,11 52,21" fill="#eab308"/>`,
  },
  archivist: {
    accent: '#d97706',
    markup:
      `<rect x="16" y="30" width="48" height="34" fill="var(--badge-text)"/>` +
      `<rect x="12" y="17" width="56" height="11" fill="#d97706"/>` +
      `<rect x="27" y="40" width="26" height="12" fill="var(--badge-bg)"/>` +
      `<rect x="33" y="44.5" width="14" height="3" fill="var(--badge-text)"/>`,
  },
  githubVeteran: {
    accent: '#d97706',
    markup:
      `<path d="M26 44l-5 22 9-4 7 6 5-20ZM54 44l5 22-9-4-7 6-5-20Z" fill="#d97706"/>` +
      `<circle cx="40" cy="33" r="20" fill="var(--badge-text)"/>` +
      `<polygon points="40,21 43,28 50.5,29 45,34 46.5,41.5 40,37.8 33.5,41.5 35,34 29.5,29 37,28" fill="var(--badge-bg)"/>`,
  },
  prolificBuilder: {
    accent: '#0d9488',
    markup:
      `<rect x="13" y="42" width="24" height="22" fill="var(--badge-text)"/>` +
      `<rect x="43" y="42" width="24" height="22" fill="var(--badge-text)"/>` +
      `<rect x="28" y="16" width="24" height="22" fill="#0d9488"/>`,
  },
  forkMagnet: {
    accent: '#dc2626',
    markup:
      `<path d="M15 24h12v18a13 13 0 0 0 26 0V24h12v18a25 25 0 0 1-50 0Z" fill="var(--badge-text)"/>` +
      `<rect x="15" y="15" width="12" height="9" fill="#dc2626"/>` +
      `<rect x="53" y="15" width="12" height="9" fill="#dc2626"/>` +
      `<circle cx="40" cy="23" r="6" fill="#dc2626"/>`,
  },
  stargazer: {
    accent: '#4f46e5',
    markup:
      `<path d="M32 48V65M31 48L20 67M33 48L44 67" stroke="var(--badge-text)" stroke-width="3.6" stroke-linecap="square"/>` +
      `<g transform="translate(32,46) rotate(-38)">` +
      `<rect x="-21" y="-3.4" width="9.5" height="6.8" fill="var(--badge-text)"/>` +
      `<path d="M-11.5-5.2L8.5-7.1V7.1L-11.5 5.2Z" fill="var(--badge-text)"/>` +
      `<path d="M10.5-7.5L20.5-8.9V8.9L10.5 7.5Z" fill="#4f46e5"/>` +
      `</g>` +
      `<polygon points="64.5,9.5 66.8,14.8 72.5,15.3 68.2,19.1 69.5,24.8 64.5,21.8 59.5,24.8 60.8,19.1 56.5,15.3 62.2,14.8" fill="#4f46e5"/>`,
  },
  stackSpecialist: {
    accent: '#0284c7',
    markup:
      `<polygon points="24,18 56,18 68,35 40,66 12,35" fill="var(--badge-text)"/>` +
      `<polygon points="24,18 56,18 48,35 32,35" fill="#0284c7"/>` +
      `<path d="M12 35h56" stroke="var(--badge-bg)" stroke-width="2.6"/>`,
  },
  liveShipper: {
    accent: '#059669',
    markup:
      `<rect x="12" y="18" width="56" height="44" rx="4" fill="var(--badge-text)"/>` +
      `<rect x="12" y="18" width="56" height="12" rx="4" fill="#059669"/>` +
      `<circle cx="31" cy="46" r="7" fill="#059669"/>` +
      `<rect x="44" y="41" width="16" height="3.5" fill="var(--badge-bg)"/>` +
      `<rect x="44" y="48" width="12" height="3.5" fill="var(--badge-bg)"/>`,
  },
  openSourceCitizen: {
    accent: '#16a34a',
    markup:
      `<circle cx="40" cy="40" r="24" fill="var(--badge-text)"/>` +
      `<circle cx="40" cy="40" r="16" fill="#16a34a"/>` +
      `<path d="M31 40.5l6.5 6.5L50 33.5" fill="none" stroke="var(--badge-bg)" stroke-width="5" stroke-linecap="square"/>`,
  },
  longTermMaintainer: {
    accent: '#d97706',
    markup:
      `<rect x="34" y="12" width="12" height="8" fill="#d97706"/>` +
      `<circle cx="40" cy="44" r="22" fill="var(--badge-text)"/>` +
      `<circle cx="40" cy="44" r="15" fill="var(--badge-bg)"/>` +
      `<path d="M40 44V32M40 44l8.5 5" fill="none" stroke="#d97706" stroke-width="4" stroke-linecap="square"/>`,
  },
  activeFleet: {
    accent: '#0284c7',
    markup:
      `<polygon points="14,44 66,18 48,62 36,48" fill="var(--badge-text)"/>` +
      `<polygon points="36,48 66,18 46,54" fill="#0284c7"/>`,
  },
  topicTagger: {
    accent: '#7c3aed',
    markup:
      `<path d="M16 39L39 16h24v24L40 63a5 5 0 0 1-7 0L16 46a5 5 0 0 1 0-7Z" fill="var(--badge-text)"/>` +
      `<circle cx="52" cy="27" r="4.5" fill="#7c3aed"/>` +
      `<path d="M31 39h14M28 47h14M36 33l-4 19M43 33l-4 19" fill="none" stroke="var(--badge-bg)" stroke-width="3.2" stroke-linecap="square"/>`,
  },
};
