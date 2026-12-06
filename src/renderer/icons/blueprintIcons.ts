export interface BlueprintArtwork {
  markup: (prefix: string) => string;
}

export const blueprintIcons: Record<string, BlueprintArtwork> = {
  nightOwl: {
    markup: (p) =>
      `<circle cx="40" cy="40" r="28" fill="none" stroke="var(--badge-accent)" stroke-width="0.7" stroke-dasharray="2.5 2.5" opacity="0.55"/>` +
      `<circle cx="49" cy="34" r="19" fill="none" stroke="var(--badge-accent)" stroke-width="0.65" stroke-dasharray="2 2" opacity="0.45"/>` +
      `<line x1="10" y1="40" x2="70" y2="40" stroke="var(--badge-accent)" stroke-width="0.6" stroke-dasharray="4 2 1 2" opacity="0.4"/>` +
      `<line x1="40" y1="10" x2="40" y2="70" stroke="var(--badge-accent)" stroke-width="0.6" stroke-dasharray="4 2 1 2" opacity="0.4"/>` +
      `<path d="M45 14A25 25 0 1 0 63 54A18.5 18.5 0 1 1 45 14Z" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M39 18A21 21 0 0 0 55 55" fill="none" stroke="var(--badge-accent)" stroke-width="0.9" opacity="0.75"/>` +
      `<circle cx="40" cy="40" r="1.6" fill="var(--badge-accent)"/>` +
      `<line x1="40" y1="40" x2="21" y2="27" stroke="var(--badge-accent)" stroke-width="0.75" opacity="0.7"/>` +
      `<path d="M55 18l2.1 5.2 5.2 2.1-5.2 2.1-2.1 5.2-2.1-5.2-5.2-2.1 5.2-2.1Z" fill="var(--badge-accent)" fill-opacity="0.2" stroke="var(--badge-text)" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<circle cx="55" cy="25.3" r="8.5" fill="none" stroke="var(--badge-accent)" stroke-width="0.6" stroke-dasharray="1.5 2" opacity="0.55"/>`,
  },
  earlyBird: {
    markup: (p) =>
      `<line x1="8" y1="59" x2="72" y2="59" stroke="var(--badge-accent)" stroke-width="0.85" opacity="0.7"/>` +
      `<line x1="40" y1="9" x2="40" y2="66" stroke="var(--badge-accent)" stroke-width="0.6" stroke-dasharray="4 2 1 2" opacity="0.45"/>` +
      `<circle cx="40" cy="39" r="22" fill="none" stroke="var(--badge-accent)" stroke-width="0.65" stroke-dasharray="2.5 2.5" opacity="0.45"/>` +
      `<circle cx="40" cy="39" r="14" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.7"/>` +
      `<circle cx="40" cy="39" r="9.5" fill="none" stroke="var(--badge-accent)" stroke-width="0.8" opacity="0.7"/>` +
      `<path d="M40 13v7M21.6 20.6l5 5M14 39h7M58.4 20.6l-5 5M66 39h-7M27.5 16l2.5 5.5M52.5 16l-2.5 5.5" stroke="var(--badge-text)" stroke-width="1.4" stroke-linecap="round"/>` +
      `<circle cx="29" cy="48" r="9" fill="none" stroke="var(--badge-accent)" stroke-width="0.6" stroke-dasharray="1.5 2" opacity="0.5"/>` +
      `<circle cx="43" cy="45" r="11" fill="none" stroke="var(--badge-accent)" stroke-width="0.6" stroke-dasharray="1.5 2" opacity="0.5"/>` +
      `<path d="M18 59h44a9 9 0 0 0-1.5-17.8A12 12 0 0 0 37.5 39A10 10 0 0 0 18 59Z" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M22 55.5h36" stroke="var(--badge-accent)" stroke-width="0.85" opacity="0.65"/>` +
      `<path d="M12 57v4M68 57v4" stroke="var(--badge-accent)" stroke-width="0.9"/>`,
  },
  weekendWarrior: {
    markup: (p) =>
      `<line x1="40" y1="8" x2="40" y2="73" stroke="var(--badge-accent)" stroke-width="0.65" stroke-dasharray="4 2 1 2" opacity="0.5"/>` +
      `<line x1="12" y1="36" x2="68" y2="36" stroke="var(--badge-accent)" stroke-width="0.6" stroke-dasharray="2.5 2.5" opacity="0.4"/>` +
      `<path d="M40 12L63 20v17c0 15.5-9.5 25-23 30C26.5 62 17 52.5 17 37V20Z" fill="var(--badge-accent)" fill-opacity="0.1" stroke="var(--badge-text)" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M40 17L58 23.5v13.5c0 12-7.5 20-18 24.2Z" fill="url(#${p}-hatch)" opacity="0.9"/>` +
      `<path d="M40 17L58 23.5v13.5c0 12-7.5 20-18 24.2C29.5 57 22 49 22 37V23.5Z" fill="none" stroke="var(--badge-accent)" stroke-width="1" stroke-linejoin="round"/>` +
      `<circle cx="24" cy="25" r="1.4" fill="var(--badge-accent)"/><circle cx="56" cy="25" r="1.4" fill="var(--badge-accent)"/><circle cx="40" cy="60.5" r="1.4" fill="var(--badge-accent)"/>` +
      `<path d="M30 40.5l7 7 14.5-15.5" fill="none" stroke="var(--badge-bg)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M30 40.5l7 7 14.5-15.5" fill="none" stroke="var(--badge-text)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M17 71h46M17 69v4M63 69v4" stroke="var(--badge-accent)" stroke-width="0.8" opacity="0.7"/>`,
  },
  marathoner: {
    markup: (p) =>
      `<line x1="40" y1="8" x2="40" y2="71" stroke="var(--badge-accent)" stroke-width="0.65" stroke-dasharray="4 2 1 2" opacity="0.5"/>` +
      `<circle cx="40" cy="49" r="19" fill="none" stroke="var(--badge-accent)" stroke-width="0.65" stroke-dasharray="2.5 2.5" opacity="0.5"/>` +
      `<circle cx="40" cy="54" r="10" fill="none" stroke="var(--badge-accent)" stroke-width="0.65" stroke-dasharray="2 2" opacity="0.5"/>` +
      `<path d="M42 12c2 10.5-7 15.5-7 24.5 0 4 2.8 6.8 6.5 6.8 4.8 0 7.5-4.8 6.5-10.5 7.8 4.8 12 12.2 12 20.7A20 20 0 0 1 20 53.5C20 39 30.5 28.5 42 12Z" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M40.5 36.5c4.5 4.8 8 9.2 8 15.5a8.5 8.5 0 0 1-17 0c0-5.8 4-11 9-15.5Z" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<path d="M40.5 45c2 2.4 3.5 4.8 3.5 7.8a3.5 3.5 0 0 1-7 0c0-3 1.5-5.4 3.5-7.8Z" fill="var(--badge-accent)" fill-opacity="0.3" stroke="var(--badge-accent)" stroke-width="1"/>` +
      `<path d="M16 68h48M16 66v4M64 66v4" stroke="var(--badge-accent)" stroke-width="0.8" opacity="0.65"/>`,
  },
  sprinter: {
    markup: (p) =>
      `<line x1="16" y1="64" x2="64" y2="16" stroke="var(--badge-accent)" stroke-width="0.65" stroke-dasharray="3 2.5" opacity="0.45"/>` +
      `<circle cx="40" cy="40" r="27" fill="none" stroke="var(--badge-accent)" stroke-width="0.65" stroke-dasharray="2.5 2.5" opacity="0.45"/>` +
      `<path d="M45 12L21 43h16.5L32.5 68L59 36H42.5Z" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.9" stroke-linejoin="round"/>` +
      `<path d="M45 12L39.5 38L59 36M21 43l18.5-5L32.5 68" fill="none" stroke="var(--badge-accent)" stroke-width="0.85" opacity="0.8"/>` +
      `<path d="M15 24h7M12 31h6M60 49h7M62 56h6" stroke="var(--badge-accent)" stroke-width="1" stroke-linecap="round" opacity="0.7"/>` +
      `<path d="M68 12v56M66 12h4M66 68h4" stroke="var(--badge-accent)" stroke-width="0.75" opacity="0.65"/>`,
  },
  polyglot: {
    markup: (p) =>
      `<line x1="8" y1="40" x2="72" y2="40" stroke="var(--badge-accent)" stroke-width="0.65" stroke-dasharray="4 2 1 2" opacity="0.45"/>` +
      `<line x1="16" y1="22" x2="64" y2="22" stroke="var(--badge-accent)" stroke-width="0.6" stroke-dasharray="2 2" opacity="0.4"/>` +
      `<line x1="16" y1="58" x2="64" y2="58" stroke="var(--badge-accent)" stroke-width="0.6" stroke-dasharray="2 2" opacity="0.4"/>` +
      `<path d="M27 24L11 40l16 16l4-4L19 40l12-12Z" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.7" stroke-linejoin="round"/>` +
      `<path d="M53 24l16 16l-16 16l-4-4l12-12l-12-12Z" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.7" stroke-linejoin="round"/>` +
      `<path d="M43.5 18h5.5L36.5 62h-5.5Z" fill="var(--badge-accent)" fill-opacity="0.22" stroke="var(--badge-text)" stroke-width="1.7" stroke-linejoin="round"/>` +
      `<circle cx="11" cy="40" r="1.5" fill="var(--badge-accent)"/><circle cx="69" cy="40" r="1.5" fill="var(--badge-accent)"/>`,
  },
  omniglot: {
    markup: (p) =>
      `<line x1="25" y1="10" x2="55" y2="70" stroke="var(--badge-accent)" stroke-width="0.75" stroke-dasharray="4 2 1 2" opacity="0.65"/>` +
      `<circle cx="25" cy="10" r="1.6" fill="var(--badge-accent)"/><circle cx="55" cy="70" r="1.6" fill="var(--badge-accent)"/>` +
      `<circle cx="40" cy="40" r="24" fill="var(--badge-accent)" fill-opacity="0.1" stroke="var(--badge-text)" stroke-width="1.9"/>` +
      `<ellipse cx="40" cy="40" rx="11.5" ry="24" fill="none" stroke="var(--badge-text)" stroke-width="1.15" opacity="0.85"/>` +
      `<ellipse cx="40" cy="40" rx="19" ry="24" fill="none" stroke="var(--badge-accent)" stroke-width="0.75" stroke-dasharray="2 2" opacity="0.65"/>` +
      `<line x1="16" y1="40" x2="64" y2="40" stroke="var(--badge-text)" stroke-width="1.15" opacity="0.85"/>` +
      `<path d="M19 29c7 3.5 14 5 21 5s14-1.5 21-5M19 51c7-3.5 14-5 21-5s14 1.5 21 5" fill="none" stroke="var(--badge-accent)" stroke-width="0.95" opacity="0.8"/>` +
      `<path d="M23 28c6 1 9 6 7 11-2 4-7 4-9 8a24 24 0 0 1 2-19Z" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1" opacity="0.85"/>` +
      `<path d="M47 20c7 3.5 12 9.5 14 17-4.5 1.5-9.5-1-11.5-5.5-2-4.5 0-7.5-2.5-11.5Z" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1" opacity="0.85"/>`,
  },
  wordsmith: {
    markup: (p) =>
      `<line x1="28" y1="62" x2="68" y2="22" stroke="var(--badge-accent)" stroke-width="0.65" stroke-dasharray="3 2" opacity="0.5"/>` +
      `<path d="M15 15h30l10 10v41H15Z" fill="var(--badge-accent)" fill-opacity="0.1" stroke="var(--badge-text)" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M45 15v10h10" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<line x1="21" y1="15" x2="21" y2="66" stroke="var(--badge-accent)" stroke-width="0.7" stroke-dasharray="2 2" opacity="0.55"/>` +
      `<path d="M25 29h17M25 36h22M25 43h19M25 50h14M25 57h11" stroke="var(--badge-accent)" stroke-width="1.25" stroke-linecap="round" opacity="0.8"/>` +
      `<path d="M43 44l19.5-19.5l5.5 5.5L48.5 49.5L41 52Z" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.7" stroke-linejoin="round"/>` +
      `<path d="M47 40l15.5-15.5l5.5 5.5L52.5 45.5Z" fill="url(#${p}-hatch)"/>` +
      `<line x1="57" y1="29.5" x2="62.5" y2="35" stroke="var(--badge-text)" stroke-width="1.3"/>` +
      `<circle cx="44" cy="49" r="1.2" fill="var(--badge-text)"/>`,
  },
  codeDiet: {
    markup: (p) =>
      `<line x1="15" y1="65" x2="65" y2="15" stroke="var(--badge-accent)" stroke-width="0.65" stroke-dasharray="4 2 1 2" opacity="0.5"/>` +
      `<circle cx="40" cy="40" r="26" fill="none" stroke="var(--badge-accent)" stroke-width="0.6" stroke-dasharray="2.5 2.5" opacity="0.4"/>` +
      `<path d="M62 17C38 17 21 29 18 55l-3 10l10-3C51 59 62 41 62 17Z" fill="var(--badge-accent)" fill-opacity="0.12" stroke="var(--badge-text)" stroke-width="1.9" stroke-linejoin="round"/>` +
      `<path d="M62 17C51 28 38 41 25 54l-10 11l10-3C51 59 62 41 62 17Z" fill="url(#${p}-hatch)" opacity="0.85"/>` +
      `<path d="M21 59L57 23" stroke="var(--badge-text)" stroke-width="1.5" stroke-linecap="round"/>` +
      `<path d="M31 49l-4-11M40 40l-3.5-10.5M49 31l-3-8.5M34 46l11 3.5M43 37l10 3" stroke="var(--badge-accent)" stroke-width="1" stroke-linecap="round" opacity="0.85"/>`,
  },
  mergeMaster: {
    markup: (p) =>
      `<line x1="25" y1="10" x2="25" y2="70" stroke="var(--badge-accent)" stroke-width="0.65" stroke-dasharray="4 2 1 2" opacity="0.5"/>` +
      `<line x1="55" y1="22" x2="55" y2="66" stroke="var(--badge-accent)" stroke-width="0.6" stroke-dasharray="2.5 2.5" opacity="0.45"/>` +
      `<circle cx="55" cy="24" r="24" fill="none" stroke="var(--badge-accent)" stroke-width="0.6" stroke-dasharray="2 2" opacity="0.35"/>` +
      `<path d="M25 27v26" stroke="var(--badge-text)" stroke-width="4.2"/>` +
      `<path d="M25 27v26" stroke="var(--badge-bg)" stroke-width="1.6"/>` +
      `<path d="M25 28c0 13 10 22 24 22" fill="none" stroke="var(--badge-text)" stroke-width="4.2"/>` +
      `<path d="M25 28c0 13 10 22 24 22" fill="none" stroke="var(--badge-bg)" stroke-width="1.6"/>` +
      `<circle cx="25" cy="20" r="7.5" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.8"/>` +
      `<circle cx="25" cy="20" r="2.5" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.2"/>` +
      `<circle cx="25" cy="60" r="7.5" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.8"/>` +
      `<circle cx="25" cy="60" r="2.5" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.2"/>` +
      `<circle cx="55" cy="50" r="7.5" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.8"/>` +
      `<circle cx="55" cy="50" r="2.5" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.2"/>`,
  },
  hawkEye: {
    markup: (p) =>
      `<line x1="6" y1="40" x2="74" y2="40" stroke="var(--badge-accent)" stroke-width="0.65" stroke-dasharray="4 2 1 2" opacity="0.5"/>` +
      `<line x1="40" y1="12" x2="40" y2="68" stroke="var(--badge-accent)" stroke-width="0.65" stroke-dasharray="4 2 1 2" opacity="0.5"/>` +
      `<path d="M10 40C18 25 28 19 40 19s22 6 30 21c-8 15-18 21-30 21S18 55 10 40Z" fill="var(--badge-accent)" fill-opacity="0.1" stroke="var(--badge-text)" stroke-width="1.9" stroke-linejoin="round"/>` +
      `<path d="M15 40C21.5 28.5 30 23.5 40 23.5s18.5 5 25 16.5c-6.5 11.5-15 16.5-25 16.5S21.5 51.5 15 40Z" fill="none" stroke="var(--badge-accent)" stroke-width="0.85" opacity="0.75"/>` +
      `<circle cx="40" cy="40" r="13.5" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.7"/>` +
      `<circle cx="40" cy="40" r="8.5" fill="var(--badge-bg)" stroke="var(--badge-accent)" stroke-width="1"/>` +
      `<circle cx="40" cy="40" r="4.2" fill="var(--badge-text)"/>` +
      `<circle cx="43.5" cy="36.5" r="1.7" fill="var(--badge-bg)"/>` +
      `<path d="M40 23v3M40 54v3M23 40h3M54 40h3" stroke="var(--badge-text)" stroke-width="1.1"/>`,
  },
  bugHunter: {
    markup: (p) =>
      `<line x1="40" y1="9" x2="40" y2="71" stroke="var(--badge-accent)" stroke-width="0.65" stroke-dasharray="4 2 1 2" opacity="0.5"/>` +
      `<circle cx="40" cy="45" r="24" fill="none" stroke="var(--badge-accent)" stroke-width="0.6" stroke-dasharray="2.5 2.5" opacity="0.4"/>` +
      `<path d="M22 36l-9-5M20 46h-10M23 56l-9 5M58 36l9-5M60 46h10M57 56l9 5" stroke="var(--badge-text)" stroke-width="1.4" stroke-linecap="round"/>` +
      `<path d="M35 19l-5-7M45 19l5-7" stroke="var(--badge-text)" stroke-width="1.4" stroke-linecap="round"/>` +
      `<circle cx="29.5" cy="11.5" r="1.6" fill="var(--badge-accent)" stroke="var(--badge-text)" stroke-width="1"/>` +
      `<circle cx="50.5" cy="11.5" r="1.6" fill="var(--badge-accent)" stroke="var(--badge-text)" stroke-width="1"/>` +
      `<path d="M31 28a9 9 0 0 1 18 0Z" fill="var(--badge-accent)" fill-opacity="0.22" stroke="var(--badge-text)" stroke-width="1.6"/>` +
      `<ellipse cx="40" cy="46" rx="18" ry="19" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.9"/>` +
      `<line x1="40" y1="27" x2="40" y2="65" stroke="var(--badge-text)" stroke-width="1.6"/>` +
      `<circle cx="31.5" cy="40" r="3" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.3"/>` +
      `<circle cx="48.5" cy="40" r="3" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.3"/>` +
      `<circle cx="33" cy="52" r="2.6" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.3"/>` +
      `<circle cx="47" cy="52" r="2.6" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.3"/>`,
  },
  necromancer: {
    markup: (p) =>
      `<line x1="40" y1="8" x2="40" y2="72" stroke="var(--badge-accent)" stroke-width="0.65" stroke-dasharray="4 2 1 2" opacity="0.5"/>` +
      `<line x1="23" y1="19" x2="23" y2="61" stroke="var(--badge-accent)" stroke-width="1.2" opacity="0.8"/>` +
      `<line x1="57" y1="19" x2="57" y2="61" stroke="var(--badge-accent)" stroke-width="1.2" opacity="0.8"/>` +
      `<path d="M27 19h26c0 10.5-6.5 16.5-13 21c6.5 4.5 13 10.5 13 21H27c0-10.5 6.5-16.5 13-21c-6.5-4.5-13-10.5-13-21Z" fill="var(--badge-accent)" fill-opacity="0.1" stroke="var(--badge-text)" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M31.5 25h17c-1.2 5.5-4.5 9-8.5 11.5c-4-2.5-7.3-6-8.5-11.5Z" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.1"/>` +
      `<path d="M30 59c2.2-6.5 6.2-9.5 10-9.5s7.8 3 10 9.5Z" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.1"/>` +
      `<line x1="40" y1="38" x2="40" y2="49" stroke="var(--badge-text)" stroke-width="1.2" stroke-dasharray="2 1.8"/>` +
      `<rect x="19" y="13" width="42" height="6" rx="2" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.8"/>` +
      `<rect x="19" y="61" width="42" height="6" rx="2" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.8"/>` +
      `<path d="M65 13v54M63 13h4M63 67h4" stroke="var(--badge-accent)" stroke-width="0.75" opacity="0.65"/>`,
  },
  teamPlayer: {
    markup: (p) =>
      `<line x1="8" y1="62" x2="72" y2="62" stroke="var(--badge-accent)" stroke-width="0.85" opacity="0.7"/>` +
      `<line x1="40" y1="11" x2="40" y2="68" stroke="var(--badge-accent)" stroke-width="0.6" stroke-dasharray="4 2 1 2" opacity="0.45"/>` +
      `<circle cx="21" cy="31" r="7.5" fill="var(--badge-accent)" fill-opacity="0.12" stroke="var(--badge-text)" stroke-width="1.5"/>` +
      `<path d="M10 58c0-8.5 4.8-13.5 11-13.5s11 5 11 13.5Z" fill="var(--badge-accent)" fill-opacity="0.12" stroke="var(--badge-text)" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<circle cx="59" cy="31" r="7.5" fill="var(--badge-accent)" fill-opacity="0.12" stroke="var(--badge-text)" stroke-width="1.5"/>` +
      `<path d="M48 58c0-8.5 4.8-13.5 11-13.5s11 5 11 13.5Z" fill="var(--badge-accent)" fill-opacity="0.12" stroke="var(--badge-text)" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<circle cx="40" cy="27" r="9.5" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.9"/>` +
      `<circle cx="40" cy="27" r="6" fill="url(#${p}-hatch)" opacity="0.8"/>` +
      `<path d="M24 62c0-10.5 6.8-16.5 16-16.5s16 6 16 16.5Z" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.9" stroke-linejoin="round"/>` +
      `<path d="M27.5 60c.8-7 5.5-11 12.5-11s11.7 4 12.5 11Z" fill="url(#${p}-hatch)" opacity="0.85"/>`,
  },
  explorer: {
    markup: (p) =>
      `<circle cx="40" cy="13.5" r="4.2" fill="none" stroke="var(--badge-text)" stroke-width="1.6"/>` +
      `<circle cx="40" cy="43" r="24" fill="var(--badge-accent)" fill-opacity="0.1" stroke="var(--badge-text)" stroke-width="1.9"/>` +
      `<circle cx="40" cy="43" r="19.5" fill="none" stroke="var(--badge-accent)" stroke-width="0.95" opacity="0.85"/>` +
      `<circle cx="40" cy="43" r="14" fill="none" stroke="var(--badge-accent)" stroke-width="0.6" stroke-dasharray="2 2" opacity="0.5"/>` +
      `<path d="M40 24v4M40 58v4M21 43h4M55 43h4M26.5 29.5l2.5 2.5M51 54l2.5 2.5M53.5 29.5L51 32M29 54l-2.5 2.5" stroke="var(--badge-accent)" stroke-width="1" stroke-linecap="round"/>` +
      `<polygon points="40,26 45.5,43 40,60 34.5,43" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<polygon points="40,26 45.5,43 34.5,43" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<circle cx="40" cy="43" r="2.8" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.4"/>`,
  },
  starMagnet: {
    markup: (p) =>
      `<circle cx="40" cy="41" r="27" fill="none" stroke="var(--badge-accent)" stroke-width="0.7" stroke-dasharray="2.5 2.5" opacity="0.55"/>` +
      `<circle cx="40" cy="41" r="12" fill="none" stroke="var(--badge-accent)" stroke-width="0.6" stroke-dasharray="2 2" opacity="0.45"/>` +
      `<path d="M40 14l8 16.5L66.5 33L53 45.8L56.2 64L40 55.4L23.8 64L27 45.8L13.5 33L32 30.5Z" fill="var(--badge-accent)" fill-opacity="0.1" stroke="var(--badge-text)" stroke-width="1.9" stroke-linejoin="round"/>` +
      `<polygon points="40,14 40,41 48,30.5" fill="url(#${p}-hatch)"/>` +
      `<polygon points="66.5,33 40,41 53,45.8" fill="url(#${p}-hatch)"/>` +
      `<polygon points="56.2,64 40,41 40,55.4" fill="url(#${p}-hatch)"/>` +
      `<polygon points="23.8,64 40,41 27,45.8" fill="url(#${p}-hatch)"/>` +
      `<polygon points="13.5,33 40,41 32,30.5" fill="url(#${p}-hatch)"/>` +
      `<path d="M40 14v41.4M13.5 33L56.2 64M66.5 33L23.8 64M32 30.5L53 45.8M48 30.5L27 45.8" stroke="var(--badge-accent)" stroke-width="0.75" opacity="0.7"/>` +
      `<circle cx="40" cy="41" r="2" fill="var(--badge-text)"/>`,
  },
  trendSetter: {
    markup: (p) =>
      `<path d="M12 14v51h56" fill="none" stroke="var(--badge-accent)" stroke-width="1.1"/>` +
      `<path d="M10 24h4M10 37h4M10 50h4M24 63v4M40 63v4M56 63v4" stroke="var(--badge-accent)" stroke-width="0.9"/>` +
      `<rect x="18" y="45" width="11" height="20" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.6"/>` +
      `<rect x="34" y="35" width="11" height="30" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.6"/>` +
      `<rect x="50" y="25" width="11" height="40" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.6"/>` +
      `<path d="M18 35l16-12l10 6l18-14" fill="none" stroke="var(--badge-text)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M53 15h9v9" fill="none" stroke="var(--badge-text)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<circle cx="18" cy="35" r="2" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.3"/>` +
      `<circle cx="34" cy="23" r="2" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.3"/>` +
      `<circle cx="44" cy="29" r="2" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.3"/>`,
  },
  socialButterfly: {
    markup: (p) =>
      `<line x1="40" y1="10" x2="40" y2="70" stroke="var(--badge-accent)" stroke-width="0.65" stroke-dasharray="4 2 1 2" opacity="0.5"/>` +
      `<path d="M36 24l-6-9M44 24l6-9" stroke="var(--badge-text)" stroke-width="1.4" stroke-linecap="round"/>` +
      `<circle cx="29.5" cy="14.5" r="1.5" fill="var(--badge-accent)" stroke="var(--badge-text)" stroke-width="1"/>` +
      `<circle cx="50.5" cy="14.5" r="1.5" fill="var(--badge-accent)" stroke="var(--badge-text)" stroke-width="1"/>` +
      `<path d="M37 38C31 21 15 16 12 27c-2.5 9 5.5 17 21.5 18Z" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M43 38c6-17 22-22 25-11c2.5 9-5.5 17-21.5 18Z" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M36 44c-13.5 0-21.5 7.5-17 15c3.8 6.5 14 3.5 18-8.5Z" fill="var(--badge-accent)" fill-opacity="0.14" stroke="var(--badge-text)" stroke-width="1.7" stroke-linejoin="round"/>` +
      `<path d="M44 44c13.5 0 21.5 7.5 17 15c-3.8 6.5-14 3.5-18-8.5Z" fill="var(--badge-accent)" fill-opacity="0.14" stroke="var(--badge-text)" stroke-width="1.7" stroke-linejoin="round"/>` +
      `<circle cx="22.5" cy="29" r="3.5" fill="var(--badge-bg)" stroke="var(--badge-accent)" stroke-width="1"/>` +
      `<circle cx="57.5" cy="29" r="3.5" fill="var(--badge-bg)" stroke="var(--badge-accent)" stroke-width="1"/>` +
      `<rect x="36.5" y="23" width="7" height="36" rx="3.5" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.7"/>`,
  },
  soloArtist: {
    markup: (p) =>
      `<line x1="38" y1="8" x2="38" y2="70" stroke="var(--badge-accent)" stroke-width="0.65" stroke-dasharray="4 2 1 2" opacity="0.5"/>` +
      `<line x1="10" y1="64" x2="70" y2="64" stroke="var(--badge-accent)" stroke-width="0.9" opacity="0.75"/>` +
      `<path d="M13 64L38 25l12 20l8-11l11 30Z" fill="var(--badge-accent)" fill-opacity="0.1" stroke="var(--badge-text)" stroke-width="1.9" stroke-linejoin="round"/>` +
      `<path d="M38 25l12 20l8-11l11 30H43Z" fill="url(#${p}-hatch)" opacity="0.9"/>` +
      `<path d="M29 39l9-14l8.5 14.2l-4.5 2.8l-4-4l-4.2 4Z" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<path d="M24 22l2-10l6.5 5.5L38 10l5.5 7.5L50 12l2 10Z" fill="var(--badge-accent)" fill-opacity="0.22" stroke="var(--badge-text)" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<circle cx="38" cy="10" r="1.5" fill="var(--badge-text)"/>` +
      `<path d="M18 52h12M15 58h17" stroke="var(--badge-accent)" stroke-width="0.75" stroke-dasharray="2 2" opacity="0.6"/>`,
  },
  archivist: {
    markup: (p) =>
      `<line x1="40" y1="11" x2="40" y2="70" stroke="var(--badge-accent)" stroke-width="0.6" stroke-dasharray="4 2 1 2" opacity="0.45"/>` +
      `<rect x="16" y="30" width="48" height="34" rx="2.5" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.9"/>` +
      `<rect x="12" y="18" width="56" height="12" rx="2.5" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.9"/>` +
      `<line x1="16" y1="24" x2="64" y2="24" stroke="var(--badge-accent)" stroke-width="0.85" stroke-dasharray="3 2" opacity="0.7"/>` +
      `<rect x="27" y="40" width="26" height="13" rx="2" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.5"/>` +
      `<line x1="32" y1="45" x2="48" y2="45" stroke="var(--badge-accent)" stroke-width="1.4" stroke-linecap="round"/>` +
      `<line x1="35" y1="49" x2="45" y2="49" stroke="var(--badge-accent)" stroke-width="1" stroke-linecap="round" opacity="0.75"/>` +
      `<path d="M16 69h48M16 67v4M64 67v4" stroke="var(--badge-accent)" stroke-width="0.8" opacity="0.7"/>`,
  },
  githubVeteran: {
    markup: (p) =>
      `<line x1="40" y1="8" x2="40" y2="71" stroke="var(--badge-accent)" stroke-width="0.6" stroke-dasharray="4 2 1 2" opacity="0.45"/>` +
      `<path d="M26 45l-6 21 10-4.5 7 6.5 6-20M54 45l6 21-10-4.5-7 6.5-6-20" fill="var(--badge-accent)" fill-opacity="0.14" stroke="var(--badge-text)" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<circle cx="40" cy="33" r="21" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.9"/>` +
      `<circle cx="40" cy="33" r="15" fill="var(--badge-bg)" stroke="var(--badge-accent)" stroke-width="1.1"/>` +
      `<polygon points="40,21 43.2,28.2 51,29 45.2,34.2 46.8,42 40,38 33.2,42 34.8,34.2 29,29 36.8,28.2" fill="var(--badge-accent)" fill-opacity="0.24" stroke="var(--badge-text)" stroke-width="1.5" stroke-linejoin="round"/>`,
  },
  prolificBuilder: {
    markup: (p) =>
      `<line x1="40" y1="10" x2="40" y2="70" stroke="var(--badge-accent)" stroke-width="0.6" stroke-dasharray="4 2 1 2" opacity="0.45"/>` +
      `<rect x="13" y="42" width="25" height="22" rx="2" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.8"/>` +
      `<rect x="42" y="42" width="25" height="22" rx="2" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.8"/>` +
      `<rect x="27.5" y="16" width="25" height="22" rx="2" fill="var(--badge-accent)" fill-opacity="0.16" stroke="var(--badge-text)" stroke-width="1.8"/>` +
      `<line x1="17" y1="48" x2="34" y2="48" stroke="var(--badge-accent)" stroke-width="0.9"/><line x1="46" y1="48" x2="63" y2="48" stroke="var(--badge-accent)" stroke-width="0.9"/>` +
      `<path d="M13 69h54M13 67v4M67 67v4" stroke="var(--badge-accent)" stroke-width="0.8" opacity="0.7"/>`,
  },
  forkMagnet: {
    markup: (p) =>
      `<circle cx="40" cy="42" r="24" fill="none" stroke="var(--badge-accent)" stroke-width="0.6" stroke-dasharray="2.5 2.5" opacity="0.5"/>` +
      `<path d="M15 15h12v27a13 13 0 0 0 26 0V15h12v27a25 25 0 0 1-50 0Z" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.9" stroke-linejoin="round"/>` +
      `<rect x="15" y="15" width="12" height="10" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.6"/>` +
      `<rect x="53" y="15" width="12" height="10" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.6"/>` +
      `<circle cx="40" cy="23" r="6.5" fill="var(--badge-accent)" fill-opacity="0.24" stroke="var(--badge-text)" stroke-width="1.6"/>`,
  },
  stargazer: {
    markup: (p) =>
      `<path d="M32 48V65M31 48L20 67M33 48L44 67" stroke="var(--badge-text)" stroke-width="1.9" stroke-linecap="round"/>` +
      `<circle cx="32" cy="48" r="3.4" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.6"/>` +
      `<g transform="translate(32,46) rotate(-38)">` +
      `<line x1="-26" y1="0" x2="36" y2="0" stroke="var(--badge-accent)" stroke-width="0.7" stroke-dasharray="4 2 1 2" opacity="0.65"/>` +
      `<rect x="-20" y="-3.2" width="8.5" height="6.4" rx="1" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.6"/>` +
      `<rect x="-22.4" y="-4.2" width="3.4" height="8.4" rx="1" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.6"/>` +
      `<path d="M-11.5-5.2L9.2-7.1V7.1L-11.5 5.2Z" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<rect x="-2.4" y="-6.8" width="4.8" height="13.6" rx="1" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.5"/>` +
      `<path d="M9.2-7.6L20.4-9V9L9.2 7.6Z" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<ellipse cx="20.4" cy="0" rx="2" ry="8.4" fill="var(--badge-accent)" fill-opacity="0.22" stroke="var(--badge-text)" stroke-width="1.4"/>` +
      `</g>` +
      `<path d="M64.5 10l2.1 5.4 5.4 2.1-5.4 2.1-2.1 5.4-2.1-5.4-5.4-2.1 5.4-2.1Z" fill="var(--badge-accent)" fill-opacity="0.28" stroke="var(--badge-text)" stroke-width="1.5" stroke-linejoin="round"/>`,
  },
  stackSpecialist: {
    markup: (p) =>
      `<line x1="40" y1="10" x2="40" y2="71" stroke="var(--badge-accent)" stroke-width="0.6" stroke-dasharray="4 2 1 2" opacity="0.45"/>` +
      `<polygon points="24,18 56,18 68,35 40,66 12,35" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.9" stroke-linejoin="round"/>` +
      `<polygon points="24,18 56,18 48,35 32,35" fill="var(--badge-bg)" stroke="var(--badge-accent)" stroke-width="1.2"/>` +
      `<path d="M12 35h56M32 35L40 66M48 35L40 66" stroke="var(--badge-accent)" stroke-width="1" opacity="0.85"/>`,
  },
  liveShipper: {
    markup: (p) =>
      `<rect x="12" y="18" width="56" height="44" rx="3" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.9"/>` +
      `<rect x="12" y="18" width="56" height="12" rx="2" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.6"/>` +
      `<circle cx="20" cy="24" r="1.8" fill="var(--badge-text)"/><circle cx="27" cy="24" r="1.8" fill="var(--badge-accent)"/>` +
      `<circle cx="31" cy="46" r="8" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.7"/>` +
      `<path d="M45 42h15M45 49h11" stroke="var(--badge-text)" stroke-width="1.9" stroke-linecap="round"/>` +
      `<path d="M12 68h56M12 66v4M68 66v4" stroke="var(--badge-accent)" stroke-width="0.8" opacity="0.7"/>`,
  },
  openSourceCitizen: {
    markup: (p) =>
      `<circle cx="40" cy="41" r="27" fill="none" stroke="var(--badge-accent)" stroke-width="0.65" stroke-dasharray="2.5 2.5" opacity="0.5"/>` +
      `<path d="M40 13l6.5 4.5 8-.8 3.2 7.2 7.2 3.2-.8 8L68.5 41l-4.5 6.5.8 8-7.2 3.2-3.2 7.2-8-.8L40 69.5l-6.5-4.5-8 .8-3.2-7.2-7.2-3.2.8-8L11.5 41l4.5-6.5-.8-8 7.2-3.2 3.2-7.2 8 .8Z" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.7" stroke-linejoin="round"/>` +
      `<circle cx="40" cy="41" r="16" fill="var(--badge-bg)" stroke="var(--badge-accent)" stroke-width="1.2"/>` +
      `<path d="M31 41.5l6.5 6.5L50.5 34" fill="none" stroke="var(--badge-text)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  longTermMaintainer: {
    markup: (p) =>
      `<line x1="40" y1="8" x2="40" y2="71" stroke="var(--badge-accent)" stroke-width="0.6" stroke-dasharray="4 2 1 2" opacity="0.45"/>` +
      `<rect x="34" y="12" width="12" height="9" rx="2" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.7"/>` +
      `<circle cx="40" cy="44" r="22" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.9"/>` +
      `<circle cx="40" cy="44" r="16" fill="var(--badge-bg)" stroke="var(--badge-accent)" stroke-width="1.1"/>` +
      `<path d="M40 44V32M40 44l9 5" fill="none" stroke="var(--badge-text)" stroke-width="2.2" stroke-linecap="round"/>` +
      `<circle cx="40" cy="44" r="2.2" fill="var(--badge-accent)"/>`,
  },
  activeFleet: {
    markup: (p) =>
      `<line x1="12" y1="54" x2="68" y2="16" stroke="var(--badge-accent)" stroke-width="0.65" stroke-dasharray="3 2.5" opacity="0.5"/>` +
      `<polygon points="14,44 66,18 48,62 36,48" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.9" stroke-linejoin="round"/>` +
      `<line x1="36" y1="48" x2="66" y2="18" stroke="var(--badge-text)" stroke-width="1.4"/>` +
      `<polygon points="16,24 36,16 29,29" fill="var(--badge-bg)" stroke="var(--badge-accent)" stroke-width="1.4" stroke-linejoin="round"/>`,
  },
  topicTagger: {
    markup: (p) =>
      `<path d="M16 39L39 16h24v24L40 63a6 6 0 0 1-8.5 0L16 47.5a6 6 0 0 1 0-8.5Z" fill="url(#${p}-hatch)" stroke="var(--badge-text)" stroke-width="1.9" stroke-linejoin="round"/>` +
      `<circle cx="52" cy="27" r="4.2" fill="var(--badge-bg)" stroke="var(--badge-text)" stroke-width="1.6"/>` +
      `<path d="M31 39h14M28 47h14M36 33l-4 19M43 33l-4 19" fill="none" stroke="var(--badge-text)" stroke-width="2.2" stroke-linecap="round"/>`,
  },
};
