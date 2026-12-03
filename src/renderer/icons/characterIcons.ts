export interface CharacterArtwork {
  backdrop: string;
  backdropLight: string;
  markup: string;
}

export const characterArtworks: Record<string, CharacterArtwork> = {
  nightOwl: {
    backdrop: '#172554',
    backdropLight: '#dbeafe',
    markup:
      '<circle cx="62" cy="18" r="1.6" fill="#fde047"/><circle cx="17" cy="22" r="1.2" fill="#93c5fd"/><path d="M58 14a7 7 0 1 1-6 10.5 5.2 5.2 0 0 0 6-10.5Z" fill="#fde047"/>' +
      '<path d="M14 66c14-3 38-3 52 0" stroke="#92400e" stroke-width="4" stroke-linecap="round"/>' +
      '<ellipse cx="40" cy="45" rx="22" ry="21" fill="#3b5998"/>' +
      '<path d="M20 34c-5 7-5 18 1 24 4-4 6-12 5-20Z" fill="#2b4275"/>' +
      '<path d="M60 34c5 7 5 18-1 24-4-4-6-12-5-20Z" fill="#2b4275"/>' +
      '<polygon points="21,29 24,15 33,24" fill="#3b5998"/><polygon points="59,29 56,15 47,24" fill="#3b5998"/>' +
      '<polygon points="24,26 25.5,19 30,24" fill="#60a5fa"/><polygon points="56,26 54.5,19 50,24" fill="#60a5fa"/>' +
      '<ellipse cx="40" cy="53" rx="13" ry="11" fill="#e0f2fe"/>' +
      '<path d="M34 51q2 2 4 0M42 51q2 2 4 0M38 56q2 2 4 0" fill="none" stroke="#93c5fd" stroke-width="1.6" stroke-linecap="round"/>' +
      '<circle cx="31" cy="37" r="8.5" fill="#ffffff"/><circle cx="49" cy="37" r="8.5" fill="#ffffff"/>' +
      '<circle cx="32" cy="37" r="4.6" fill="#0f172a"/><circle cx="50" cy="37" r="4.6" fill="#0f172a"/>' +
      '<circle cx="33.8" cy="35.2" r="1.6" fill="#ffffff"/><circle cx="51.8" cy="35.2" r="1.6" fill="#ffffff"/>' +
      '<polygon points="40,40 35.5,46 44.5,46" fill="#f59e0b"/>',
  },
  earlyBird: {
    backdrop: '#431407',
    backdropLight: '#ffedd5',
    markup:
      '<path d="M12 58a28 28 0 0 1 56 0Z" fill="#fb923c" opacity="0.35"/>' +
      '<path d="M40 9v5M21 15l3.5 3.5M59 15l-3.5 3.5" stroke="#fdba74" stroke-width="2.2" stroke-linecap="round"/>' +
      '<ellipse cx="40" cy="46" rx="21" ry="19" fill="#fbbf24"/>' +
      '<path d="M21 44c-6 1-8 8-3 12 3-1 6-4 7-8Z" fill="#f59e0b"/>' +
      '<path d="M59 44c6 1 8 8 3 12-3-1-6-4-7-8Z" fill="#f59e0b"/>' +
      '<path d="M35 28c-1-6 3-10 6-11-1 4 0 7 2 10Z" fill="#f97316"/>' +
      '<path d="M41 27c2-5 6-7 9-6-2 3-2 6-1 8Z" fill="#fb923c"/>' +
      '<ellipse cx="40" cy="54" rx="12" ry="8" fill="#fef3c7"/>' +
      '<circle cx="32" cy="41" r="4.2" fill="#0f172a"/><circle cx="48" cy="41" r="4.2" fill="#0f172a"/>' +
      '<circle cx="33.4" cy="39.6" r="1.5" fill="#ffffff"/><circle cx="49.4" cy="39.6" r="1.5" fill="#ffffff"/>' +
      '<ellipse cx="25.5" cy="47" rx="4" ry="2.2" fill="#fb7185" opacity="0.75"/>' +
      '<ellipse cx="54.5" cy="47" rx="4" ry="2.2" fill="#fb7185" opacity="0.75"/>' +
      '<polygon points="40,44 35,50 45,50" fill="#ea580c"/>' +
      '<path d="M12 65h56" stroke="#f97316" stroke-width="3" stroke-linecap="round"/>',
  },
  weekendWarrior: {
    backdrop: '#1e293b',
    backdropLight: '#e2e8f0',
    markup:
      '<path d="M33 22c0-9 10-12 19-9-3 3-4 6-3 10Z" fill="#dc2626"/>' +
      '<path d="M36 22c0-6 7-8 13-6-2 2-2 4-2 6Z" fill="#f87171"/>' +
      '<path d="M22 57c0-7 8-11 18-11s18 4 18 11v9H22Z" fill="#475569"/>' +
      '<rect x="20" y="22" width="40" height="36" rx="14" fill="#94a3b8"/>' +
      '<path d="M26 24h28a10 10 0 0 1 10 10v2H16v-2a10 10 0 0 1 10-10Z" fill="#cbd5e1" opacity="0.45"/>' +
      '<rect x="24" y="34" width="32" height="13" rx="6" fill="#0f172a"/>' +
      '<circle cx="33" cy="40.5" r="3.4" fill="#38bdf8"/><circle cx="47" cy="40.5" r="3.4" fill="#38bdf8"/>' +
      '<circle cx="34.2" cy="39.3" r="1.2" fill="#ffffff"/><circle cx="48.2" cy="39.3" r="1.2" fill="#ffffff"/>' +
      '<path d="M36 52h8" stroke="#475569" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M52 46l12 4v8c0 6-5 10-12 12-7-2-12-6-12-12v-8l12-4Z" fill="#f59e0b" stroke="#fef3c7" stroke-width="2"/>' +
      '<path d="M48 57l3 3 6-6" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  marathoner: {
    backdrop: '#451a03',
    backdropLight: '#fef3c7',
    markup:
      '<path d="M40 10c9 10 18 19 18 32a18 18 0 0 1-36 0c0-13 9-22 18-32Z" fill="#f97316" opacity="0.35"/>' +
      '<circle cx="40" cy="43" r="20" fill="#fb923c"/>' +
      '<path d="M20 34h40v7H20Z" fill="#dc2626"/>' +
      '<path d="M59 35l12-5-3 7 6 3-15 1Z" fill="#ef4444"/>' +
      '<circle cx="33" cy="45" r="3.5" fill="#0f172a"/><circle cx="47" cy="45" r="3.5" fill="#0f172a"/>' +
      '<circle cx="34.2" cy="43.8" r="1.2" fill="#ffffff"/><circle cx="48.2" cy="43.8" r="1.2" fill="#ffffff"/>' +
      '<path d="M29 40l7 2M51 40l-7 2" stroke="#7c2d12" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M34 53c3.5 3.5 8.5 3.5 12 0" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M29 63c3-4 19-4 22 0v5H29Z" fill="#ea580c"/>',
  },
  sprinter: {
    backdrop: '#422006',
    backdropLight: '#fef9c3',
    markup:
      '<path d="M10 34h10M8 44h12M62 34h10M60 44h12" stroke="#facc15" stroke-width="2.4" stroke-linecap="round" opacity="0.7"/>' +
      '<circle cx="40" cy="45" r="20" fill="#facc15"/>' +
      '<polygon points="44,10 31,26 39,26 35,36 51,21 42,21" fill="#f97316" stroke="#fff7ed" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<rect x="20" y="36" width="40" height="13" rx="6.5" fill="#0f172a"/>' +
      '<rect x="24" y="38.5" width="13.5" height="8" rx="3.5" fill="#38bdf8"/>' +
      '<rect x="42.5" y="38.5" width="13.5" height="8" rx="3.5" fill="#38bdf8"/>' +
      '<path d="M27 40l4 5M45.5 40l4 5" stroke="#e0f2fe" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M34 55c4 3 8 3 12 0" fill="none" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/>',
  },
  polyglot: {
    backdrop: '#042f2e',
    backdropLight: '#ccfbf1',
    markup:
      '<circle cx="40" cy="48" r="18" fill="#2dd4bf"/>' +
      '<polygon points="22,34 40,10 58,34" fill="#0f766e"/>' +
      '<ellipse cx="40" cy="34" rx="25" ry="5.5" fill="#14b8a6"/>' +
      '<rect x="35" y="25" width="10" height="7" rx="1.5" fill="#facc15"/>' +
      '<rect x="37.5" y="27" width="5" height="3" rx="0.8" fill="#0f766e"/>' +
      '<circle cx="33" cy="47" r="3.6" fill="#0f172a"/><circle cx="47" cy="47" r="3.6" fill="#0f172a"/>' +
      '<circle cx="34.2" cy="45.8" r="1.3" fill="#ffffff"/><circle cx="48.2" cy="45.8" r="1.3" fill="#ffffff"/>' +
      '<path d="M35 55c3 2.8 7 2.8 10 0" fill="none" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M61 20l4 4-4 4M19 20l-4 4 4 4" fill="none" stroke="#5eead4" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  omniglot: {
    backdrop: '#0c4a6e',
    backdropLight: '#e0f2fe',
    markup:
      '<ellipse cx="40" cy="42" rx="31" ry="11" transform="rotate(-18 40 42)" fill="none" stroke="#facc15" stroke-width="2.4"/>' +
      '<circle cx="40" cy="42" r="21" fill="#0ea5e9"/>' +
      '<path d="M25 32c5 2 8 6 6 11-2 4-7 4-9 8a21 21 0 0 1 3-19Z" fill="#34d399"/>' +
      '<path d="M48 25c6 3 10 9 11 16-4 1-8-1-10-4-2-4 0-8-1-12Z" fill="#34d399"/>' +
      '<path d="M46 53c5-2 9 0 11 4a21 21 0 0 1-14 6c1-4 1-8 3-10Z" fill="#34d399"/>' +
      '<circle cx="33" cy="41" r="3.5" fill="#0f172a"/><circle cx="47" cy="41" r="3.5" fill="#0f172a"/>' +
      '<circle cx="34.2" cy="39.8" r="1.3" fill="#ffffff"/><circle cx="48.2" cy="39.8" r="1.3" fill="#ffffff"/>' +
      '<path d="M35 49c3 2.8 7 2.8 10 0" fill="none" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/>' +
      '<circle cx="67" cy="31" r="3.2" fill="#fde047"/>',
  },
  wordsmith: {
    backdrop: '#1e293b',
    backdropLight: '#f1f5f9',
    markup:
      '<rect x="18" y="20" width="38" height="46" rx="9" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>' +
      '<path d="M24 28h20M24 34h14" stroke="#94a3b8" stroke-width="2.4" stroke-linecap="round"/>' +
      '<circle cx="31" cy="45" r="5.5" fill="none" stroke="#0f172a" stroke-width="2"/>' +
      '<circle cx="43" cy="45" r="5.5" fill="none" stroke="#0f172a" stroke-width="2"/>' +
      '<line x1="36.5" y1="45" x2="37.5" y2="45" stroke="#0f172a" stroke-width="2"/>' +
      '<circle cx="31" cy="45" r="2.2" fill="#0f172a"/><circle cx="43" cy="45" r="2.2" fill="#0f172a"/>' +
      '<path d="M33 55c2.5 2.4 5.5 2.4 8 0" fill="none" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M51 37l16-19c4 6 1 16-7 22l-9 5Z" fill="#0284c7"/>' +
      '<path d="M50 45l14-18" stroke="#bae6fd" stroke-width="1.8" stroke-linecap="round"/>',
  },
  codeDiet: {
    backdrop: '#052e16',
    backdropLight: '#dcfce7',
    markup:
      '<path d="M40 23c6-9 16-10 19-7-2 8-10 12-19 7Z" fill="#4ade80"/>' +
      '<path d="M40 23c-4-7-11-8-14-5 2 6 8 9 14 5Z" fill="#22c55e"/>' +
      '<circle cx="40" cy="45" r="21" fill="#16a34a"/>' +
      '<path d="M21 38h38v14H21Z" fill="#0f172a"/>' +
      '<rect x="24" y="40" width="32" height="10" rx="5" fill="#fef3c7"/>' +
      '<circle cx="33" cy="45" r="3.2" fill="#0f172a"/><circle cx="47" cy="45" r="3.2" fill="#0f172a"/>' +
      '<circle cx="34.1" cy="43.9" r="1.2" fill="#ffffff"/><circle cx="48.1" cy="43.9" r="1.2" fill="#ffffff"/>' +
      '<path d="M58 43l11-4-2 6 5 4-14-1Z" fill="#22c55e"/>',
  },
  mergeMaster: {
    backdrop: '#082f49',
    backdropLight: '#e0f2fe',
    markup:
      '<line x1="30" y1="26" x2="25" y2="15" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/>' +
      '<line x1="50" y1="26" x2="55" y2="15" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="25" cy="14" r="4.2" fill="#facc15"/><circle cx="55" cy="14" r="4.2" fill="#34d399"/>' +
      '<rect x="18" y="25" width="44" height="36" rx="12" fill="#38bdf8"/>' +
      '<rect x="24" y="32" width="32" height="19" rx="7" fill="#0f172a"/>' +
      '<circle cx="33" cy="41.5" r="3.6" fill="#38bdf8"/><circle cx="47" cy="41.5" r="3.6" fill="#38bdf8"/>' +
      '<circle cx="34.2" cy="40.2" r="1.3" fill="#ffffff"/><circle cx="48.2" cy="40.2" r="1.3" fill="#ffffff"/>' +
      '<rect x="31" y="55" width="18" height="3.2" rx="1.6" fill="#0369a1"/>' +
      '<rect x="13" y="38" width="5" height="10" rx="2.5" fill="#0284c7"/>' +
      '<rect x="62" y="38" width="5" height="10" rx="2.5" fill="#0284c7"/>',
  },
  hawkEye: {
    backdrop: '#042f2e',
    backdropLight: '#ccfbf1',
    markup:
      '<path d="M22 26l6-11 7 8 5-9 5 9 7-8 6 11Z" fill="#0f766e"/>' +
      '<ellipse cx="40" cy="45" rx="22" ry="20" fill="#14b8a6"/>' +
      '<path d="M22 36l16 6-13 5Z" fill="#115e59"/><path d="M58 36l-16 6 13 5Z" fill="#115e59"/>' +
      '<circle cx="32" cy="42" r="5.5" fill="#fef08a"/><circle cx="48" cy="42" r="5.5" fill="#fef08a"/>' +
      '<circle cx="32.5" cy="42" r="2.8" fill="#0f172a"/><circle cx="48.5" cy="42" r="2.8" fill="#0f172a"/>' +
      '<circle cx="33.6" cy="40.8" r="1.1" fill="#ffffff"/><circle cx="49.6" cy="40.8" r="1.1" fill="#ffffff"/>' +
      '<path d="M40 46l-6 8c3 3 9 3 12 0Z" fill="#f59e0b"/>' +
      '<path d="M40 46v9" stroke="#b45309" stroke-width="1.6"/>',
  },
  bugHunter: {
    backdrop: '#450a0a',
    backdropLight: '#fee2e2',
    markup:
      '<path d="M26 24c0-7 6-11 14-11s14 4 14 11Z" fill="#d97706"/>' +
      '<ellipse cx="40" cy="24" rx="18" ry="3.5" fill="#b45309"/>' +
      '<ellipse cx="40" cy="47" rx="18" ry="19" fill="#ef4444"/>' +
      '<path d="M40 29v37" stroke="#0f172a" stroke-width="2.6"/>' +
      '<circle cx="30" cy="42" r="3.4" fill="#0f172a"/><circle cx="50" cy="42" r="3.4" fill="#0f172a"/>' +
      '<circle cx="31" cy="54" r="3" fill="#0f172a"/><circle cx="49" cy="54" r="3" fill="#0f172a"/>' +
      '<circle cx="35" cy="28" r="2.6" fill="#ffffff"/><circle cx="45" cy="28" r="2.6" fill="#ffffff"/>' +
      '<circle cx="35.5" cy="28" r="1.4" fill="#0f172a"/><circle cx="45.5" cy="28" r="1.4" fill="#0f172a"/>' +
      '<circle cx="59" cy="52" r="7.5" fill="#bae6fd" stroke="#f59e0b" stroke-width="2.6"/>' +
      '<line x1="64.5" y1="57.5" x2="70" y2="63" stroke="#92400e" stroke-width="3.2" stroke-linecap="round"/>',
  },
  necromancer: {
    backdrop: '#1e1b4b',
    backdropLight: '#e0e7ff',
    markup:
      '<path d="M20 62V38a20 20 0 0 1 40 0v24l-7-5-6 5-7-5-7 5-6-5-7 5Z" fill="#f1f5f9"/>' +
      '<path d="M25 22l15-11 15 11Z" fill="#334155"/>' +
      '<ellipse cx="40" cy="22" rx="19" ry="4" fill="#475569"/>' +
      '<circle cx="33" cy="41" r="4" fill="#0f172a"/><circle cx="47" cy="41" r="4" fill="#0f172a"/>' +
      '<circle cx="34.4" cy="39.6" r="1.5" fill="#ffffff"/><circle cx="48.4" cy="39.6" r="1.5" fill="#ffffff"/>' +
      '<ellipse cx="40" cy="49" rx="3.5" ry="2.4" fill="#0f172a"/>' +
      '<rect x="57" y="16" width="12" height="2.4" rx="1.2" fill="#f59e0b"/>' +
      '<rect x="57" y="31" width="12" height="2.4" rx="1.2" fill="#f59e0b"/>' +
      '<polygon points="59,18.4 67,18.4 63,24.8 67,31 59,31 63,24.8" fill="#fde047"/>',
  },
  teamPlayer: {
    backdrop: '#0f172a',
    backdropLight: '#e0f2fe',
    markup:
      '<circle cx="22" cy="45" r="14" fill="#60a5fa"/>' +
      '<circle cx="19" cy="44" r="2.2" fill="#0f172a"/><circle cx="26" cy="44" r="2.2" fill="#0f172a"/>' +
      '<circle cx="58" cy="45" r="14" fill="#34d399"/>' +
      '<circle cx="54" cy="44" r="2.2" fill="#0f172a"/><circle cx="61" cy="44" r="2.2" fill="#0f172a"/>' +
      '<circle cx="40" cy="40" r="17" fill="#38bdf8" stroke="#0f172a" stroke-width="2"/>' +
      '<circle cx="34" cy="38" r="3.2" fill="#0f172a"/><circle cx="46" cy="38" r="3.2" fill="#0f172a"/>' +
      '<circle cx="35.1" cy="36.9" r="1.2" fill="#ffffff"/><circle cx="47.1" cy="36.9" r="1.2" fill="#ffffff"/>' +
      '<path d="M35 46c3 2.8 7 2.8 10 0" fill="none" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M23 63c4-7 30-7 34 0" fill="#0284c7" opacity="0.6"/>',
  },
  explorer: {
    backdrop: '#0f172a',
    backdropLight: '#e2e8f0',
    markup:
      '<circle cx="17" cy="19" r="1.5" fill="#fde047"/><circle cx="64" cy="24" r="1.5" fill="#38bdf8"/>' +
      '<line x1="40" y1="22" x2="40" y2="14" stroke="#94a3b8" stroke-width="3"/>' +
      '<circle cx="40" cy="13" r="4" fill="#f97316"/>' +
      '<circle cx="40" cy="43" r="22" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>' +
      '<rect x="23" y="29" width="34" height="26" rx="12" fill="#0f172a"/>' +
      '<path d="M28 33c3-2 7-2 10-1" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" opacity="0.5"/>' +
      '<circle cx="34" cy="42" r="3.2" fill="#38bdf8"/><circle cx="46" cy="42" r="3.2" fill="#38bdf8"/>' +
      '<circle cx="35.1" cy="40.9" r="1.2" fill="#ffffff"/><circle cx="47.1" cy="40.9" r="1.2" fill="#ffffff"/>' +
      '<path d="M35 49c3 2.2 7 2.2 10 0" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round"/>' +
      '<polygon points="62,53 64,58 69,60 64,62 62,67 60,62 55,60 60,58" fill="#facc15"/>',
  },
  starMagnet: {
    backdrop: '#422006',
    backdropLight: '#fef9c3',
    markup:
      '<circle cx="16" cy="22" r="2.2" fill="#fde047"/><circle cx="65" cy="20" r="1.8" fill="#fb923c"/><circle cx="62" cy="60" r="2" fill="#fde047"/>' +
      '<polygon points="40,11 48,29 68,31.5 53,45 57,64 40,54.5 23,64 27,45 12,31.5 32,29" fill="#facc15" stroke="#fef08a" stroke-width="2" stroke-linejoin="round"/>' +
      '<circle cx="33" cy="39" r="3.4" fill="#0f172a"/><circle cx="47" cy="39" r="3.4" fill="#0f172a"/>' +
      '<circle cx="34.2" cy="37.8" r="1.2" fill="#ffffff"/><circle cx="48.2" cy="37.8" r="1.2" fill="#ffffff"/>' +
      '<ellipse cx="27" cy="44" rx="3.2" ry="1.8" fill="#fb7185" opacity="0.7"/>' +
      '<ellipse cx="53" cy="44" rx="3.2" ry="1.8" fill="#fb7185" opacity="0.7"/>' +
      '<path d="M35 46c3 2.8 7 2.8 10 0" fill="none" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/>',
  },
  trendSetter: {
    backdrop: '#4c0519',
    backdropLight: '#ffe4e6',
    markup:
      '<circle cx="18" cy="22" r="1.8" fill="#fda4af"/><circle cx="63" cy="18" r="2" fill="#fde047"/>' +
      '<polygon points="32,54 40,70 48,54" fill="#facc15"/>' +
      '<polygon points="35,54 40,64 45,54" fill="#f97316"/>' +
      '<polygon points="24,41 13,54 25,52" fill="#e11d48"/><polygon points="56,41 67,54 55,52" fill="#e11d48"/>' +
      '<path d="M40 10c12 10 16 24 16 44H24c0-20 4-34 16-44Z" fill="#f43f5e"/>' +
      '<path d="M40 10c6 5 10 12 12 20H28c2-8 6-15 12-20Z" fill="#fb7185"/>' +
      '<circle cx="40" cy="36" r="9.5" fill="#e0f2fe" stroke="#0f172a" stroke-width="2"/>' +
      '<circle cx="36.5" cy="35" r="2.2" fill="#0f172a"/><circle cx="43.5" cy="35" r="2.2" fill="#0f172a"/>' +
      '<path d="M37 40c1.8 1.8 4.2 1.8 6 0" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round"/>',
  },
  socialButterfly: {
    backdrop: '#4c0519',
    backdropLight: '#ffe4e6',
    markup:
      '<ellipse cx="23" cy="34" rx="15" ry="13" fill="#fb7185"/><ellipse cx="57" cy="34" rx="15" ry="13" fill="#fb7185"/>' +
      '<circle cx="21" cy="32" r="5" fill="#fef3c7" opacity="0.85"/><circle cx="59" cy="32" r="5" fill="#fef3c7" opacity="0.85"/>' +
      '<ellipse cx="26" cy="51" rx="11" ry="10" fill="#f43f5e"/><ellipse cx="54" cy="51" rx="11" ry="10" fill="#f43f5e"/>' +
      '<circle cx="25" cy="52" r="3.4" fill="#fecdd3"/><circle cx="55" cy="52" r="3.4" fill="#fecdd3"/>' +
      '<path d="M36 22c-3-6-7-8-10-6M44 22c3-6 7-8 10-6" fill="none" stroke="#fda4af" stroke-width="2.2" stroke-linecap="round"/>' +
      '<rect x="34.5" y="22" width="11" height="39" rx="5.5" fill="#1e293b"/>' +
      '<circle cx="37.5" cy="31" r="2" fill="#ffffff"/><circle cx="42.5" cy="31" r="2" fill="#ffffff"/>' +
      '<path d="M37.5 36c1.5 1.5 3.5 1.5 5 0" fill="none" stroke="#fda4af" stroke-width="1.8" stroke-linecap="round"/>',
  },
  soloArtist: {
    backdrop: '#1e293b',
    backdropLight: '#e2e8f0',
    markup:
      '<polygon points="10,64 26,40 40,56 54,36 70,64" fill="#334155" opacity="0.55"/>' +
      '<circle cx="40" cy="46" r="19" fill="#cbd5e1"/>' +
      '<polygon points="22,30 26,14 35,23 40,12 45,23 54,14 58,30" fill="#facc15" stroke="#fef08a" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<circle cx="40" cy="24" r="2.6" fill="#10b981"/>' +
      '<circle cx="33" cy="45" r="3.4" fill="#0f172a"/><circle cx="47" cy="45" r="3.4" fill="#0f172a"/>' +
      '<circle cx="34.2" cy="43.8" r="1.2" fill="#ffffff"/><circle cx="48.2" cy="43.8" r="1.2" fill="#ffffff"/>' +
      '<path d="M35 54h10" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/>',
  },
  archivist: {
    backdrop: '#451a03',
    backdropLight: '#fef3c7',
    markup:
      '<rect x="17" y="30" width="46" height="34" rx="8" fill="#d97706"/>' +
      '<rect x="14" y="21" width="52" height="12" rx="5" fill="#f59e0b"/>' +
      '<rect x="22" y="15" width="14" height="8" rx="2" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>' +
      '<rect x="44" y="16" width="14" height="7" rx="2" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5"/>' +
      '<rect x="34" y="29" width="12" height="8" rx="2.5" fill="#fde047" stroke="#92400e" stroke-width="1.6"/>' +
      '<circle cx="31" cy="47" r="3.6" fill="#0f172a"/><circle cx="49" cy="47" r="3.6" fill="#0f172a"/>' +
      '<circle cx="32.2" cy="45.8" r="1.3" fill="#ffffff"/><circle cx="50.2" cy="45.8" r="1.3" fill="#ffffff"/>' +
      '<path d="M35 55c3 2.4 7 2.4 10 0" fill="none" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/>',
  },
};
