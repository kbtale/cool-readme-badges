const WEEKDAY_TO_ISO: Record<string, number> = {
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
  Sun: 7,
};

const LOCATION_TIMEZONES: Record<string, string> = {
  utc: 'UTC',
  gmt: 'UTC',
  pst: 'America/Los_Angeles',
  pdt: 'America/Los_Angeles',
  mst: 'America/Denver',
  mdt: 'America/Denver',
  cst: 'America/Chicago',
  cdt: 'America/Chicago',
  est: 'America/New_York',
  edt: 'America/New_York',
  ast: 'America/Santo_Domingo',
  bst: 'Europe/London',
  wet: 'Europe/Lisbon',
  cet: 'Europe/Berlin',
  cest: 'Europe/Berlin',
  eet: 'Europe/Athens',
  ist: 'Asia/Kolkata',
  jst: 'Asia/Tokyo',
  kst: 'Asia/Seoul',
  sgt: 'Asia/Singapore',
  hkt: 'Asia/Hong_Kong',
  aest: 'Australia/Sydney',
  aedt: 'Australia/Sydney',
  nzst: 'Pacific/Auckland',
  brt: 'America/Sao_Paulo',

  'san francisco': 'America/Los_Angeles',
  'los angeles': 'America/Los_Angeles',
  'san diego': 'America/Los_Angeles',
  'san jose': 'America/Los_Angeles',
  'palo alto': 'America/Los_Angeles',
  'mountain view': 'America/Los_Angeles',
  oakland: 'America/Los_Angeles',
  seattle: 'America/Los_Angeles',
  portland: 'America/Los_Angeles',
  'las vegas': 'America/Los_Angeles',
  california: 'America/Los_Angeles',
  ca: 'America/Los_Angeles',
  washington: 'America/Los_Angeles',
  oregon: 'America/Los_Angeles',
  denver: 'America/Denver',
  boulder: 'America/Denver',
  'salt lake city': 'America/Denver',
  phoenix: 'America/Phoenix',
  colorado: 'America/Denver',
  utah: 'America/Denver',
  chicago: 'America/Chicago',
  austin: 'America/Chicago',
  dallas: 'America/Chicago',
  houston: 'America/Chicago',
  minneapolis: 'America/Chicago',
  nashville: 'America/Chicago',
  texas: 'America/Chicago',
  tx: 'America/Chicago',
  illinois: 'America/Chicago',
  'new york': 'America/New_York',
  'new york city': 'America/New_York',
  nyc: 'America/New_York',
  brooklyn: 'America/New_York',
  manhattan: 'America/New_York',
  boston: 'America/New_York',
  cambridge: 'America/New_York',
  philadelphia: 'America/New_York',
  miami: 'America/New_York',
  atlanta: 'America/New_York',
  raleigh: 'America/New_York',
  pittsburgh: 'America/New_York',
  detroit: 'America/New_York',
  'washington dc': 'America/New_York',
  'washington d.c.': 'America/New_York',
  ny: 'America/New_York',
  florida: 'America/New_York',
  massachusetts: 'America/New_York',
  virginia: 'America/New_York',
  honolulu: 'Pacific/Honolulu',
  hawaii: 'Pacific/Honolulu',
  anchorage: 'America/Anchorage',

  toronto: 'America/Toronto',
  montreal: 'America/Toronto',
  ottawa: 'America/Toronto',
  waterloo: 'America/Toronto',
  ontario: 'America/Toronto',
  quebec: 'America/Toronto',
  vancouver: 'America/Vancouver',
  victoria: 'America/Vancouver',
  calgary: 'America/Edmonton',
  edmonton: 'America/Edmonton',
  winnipeg: 'America/Winnipeg',
  halifax: 'America/Halifax',
  canada: 'America/Toronto',

  'mexico city': 'America/Mexico_City',
  cdmx: 'America/Mexico_City',
  guadalajara: 'America/Mexico_City',
  monterrey: 'America/Monterrey',
  mexico: 'America/Mexico_City',
  'santo domingo': 'America/Santo_Domingo',
  'dominican republic': 'America/Santo_Domingo',
  'san juan': 'America/Puerto_Rico',
  bogota: 'America/Bogota',
  medellin: 'America/Bogota',
  colombia: 'America/Bogota',
  lima: 'America/Lima',
  peru: 'America/Lima',
  santiago: 'America/Santiago',
  chile: 'America/Santiago',
  'buenos aires': 'America/Argentina/Buenos_Aires',
  cordoba: 'America/Argentina/Cordoba',
  argentina: 'America/Argentina/Buenos_Aires',
  montevideo: 'America/Montevideo',
  uruguay: 'America/Montevideo',
  'sao paulo': 'America/Sao_Paulo',
  'rio de janeiro': 'America/Sao_Paulo',
  'belo horizonte': 'America/Sao_Paulo',
  curitiba: 'America/Sao_Paulo',
  florianopolis: 'America/Sao_Paulo',
  brasilia: 'America/Sao_Paulo',
  brazil: 'America/Sao_Paulo',
  brasil: 'America/Sao_Paulo',

  london: 'Europe/London',
  manchester: 'Europe/London',
  edinburgh: 'Europe/London',
  bristol: 'Europe/London',
  oxford: 'Europe/London',
  uk: 'Europe/London',
  'united kingdom': 'Europe/London',
  england: 'Europe/London',
  scotland: 'Europe/London',
  dublin: 'Europe/Dublin',
  ireland: 'Europe/Dublin',
  lisbon: 'Europe/Lisbon',
  porto: 'Europe/Lisbon',
  portugal: 'Europe/Lisbon',
  madrid: 'Europe/Madrid',
  barcelona: 'Europe/Madrid',
  valencia: 'Europe/Madrid',
  seville: 'Europe/Madrid',
  spain: 'Europe/Madrid',
  paris: 'Europe/Paris',
  lyon: 'Europe/Paris',
  marseille: 'Europe/Paris',
  toulouse: 'Europe/Paris',
  france: 'Europe/Paris',
  amsterdam: 'Europe/Amsterdam',
  rotterdam: 'Europe/Amsterdam',
  utrecht: 'Europe/Amsterdam',
  netherlands: 'Europe/Amsterdam',
  brussels: 'Europe/Brussels',
  antwerp: 'Europe/Brussels',
  belgium: 'Europe/Brussels',
  berlin: 'Europe/Berlin',
  munich: 'Europe/Berlin',
  munchen: 'Europe/Berlin',
  hamburg: 'Europe/Berlin',
  frankfurt: 'Europe/Berlin',
  cologne: 'Europe/Berlin',
  stuttgart: 'Europe/Berlin',
  germany: 'Europe/Berlin',
  deutschland: 'Europe/Berlin',
  zurich: 'Europe/Zurich',
  geneva: 'Europe/Zurich',
  basel: 'Europe/Zurich',
  switzerland: 'Europe/Zurich',
  vienna: 'Europe/Vienna',
  austria: 'Europe/Vienna',
  milan: 'Europe/Rome',
  rome: 'Europe/Rome',
  turin: 'Europe/Rome',
  italy: 'Europe/Rome',
  stockholm: 'Europe/Stockholm',
  gothenburg: 'Europe/Stockholm',
  sweden: 'Europe/Stockholm',
  copenhagen: 'Europe/Copenhagen',
  denmark: 'Europe/Copenhagen',
  oslo: 'Europe/Oslo',
  norway: 'Europe/Oslo',
  helsinki: 'Europe/Helsinki',
  finland: 'Europe/Helsinki',
  warsaw: 'Europe/Warsaw',
  krakow: 'Europe/Warsaw',
  wroclaw: 'Europe/Warsaw',
  gdansk: 'Europe/Warsaw',
  poland: 'Europe/Warsaw',
  prague: 'Europe/Prague',
  czechia: 'Europe/Prague',
  'czech republic': 'Europe/Prague',
  budapest: 'Europe/Budapest',
  hungary: 'Europe/Budapest',
  bucharest: 'Europe/Bucharest',
  romania: 'Europe/Bucharest',
  sofia: 'Europe/Sofia',
  athens: 'Europe/Athens',
  greece: 'Europe/Athens',
  kyiv: 'Europe/Kyiv',
  ukraine: 'Europe/Kyiv',
  istanbul: 'Europe/Istanbul',
  ankara: 'Europe/Istanbul',
  turkey: 'Europe/Istanbul',
  tallinn: 'Europe/Tallinn',
  estonia: 'Europe/Tallinn',
  vilnius: 'Europe/Vilnius',
  riga: 'Europe/Riga',

  tokyo: 'Asia/Tokyo',
  osaka: 'Asia/Tokyo',
  kyoto: 'Asia/Tokyo',
  yokohama: 'Asia/Tokyo',
  japan: 'Asia/Tokyo',
  seoul: 'Asia/Seoul',
  busan: 'Asia/Seoul',
  'south korea': 'Asia/Seoul',
  korea: 'Asia/Seoul',
  singapore: 'Asia/Singapore',
  'hong kong': 'Asia/Hong_Kong',
  taipei: 'Asia/Taipei',
  taiwan: 'Asia/Taipei',
  beijing: 'Asia/Shanghai',
  shanghai: 'Asia/Shanghai',
  shenzhen: 'Asia/Shanghai',
  hangzhou: 'Asia/Shanghai',
  guangzhou: 'Asia/Shanghai',
  chengdu: 'Asia/Shanghai',
  china: 'Asia/Shanghai',
  bangalore: 'Asia/Kolkata',
  bengaluru: 'Asia/Kolkata',
  mumbai: 'Asia/Kolkata',
  delhi: 'Asia/Kolkata',
  'new delhi': 'Asia/Kolkata',
  hyderabad: 'Asia/Kolkata',
  pune: 'Asia/Kolkata',
  chennai: 'Asia/Kolkata',
  kolkata: 'Asia/Kolkata',
  gurgaon: 'Asia/Kolkata',
  noida: 'Asia/Kolkata',
  india: 'Asia/Kolkata',
  jakarta: 'Asia/Jakarta',
  bali: 'Asia/Makassar',
  indonesia: 'Asia/Jakarta',
  manila: 'Asia/Manila',
  philippines: 'Asia/Manila',
  bangkok: 'Asia/Bangkok',
  thailand: 'Asia/Bangkok',
  hanoi: 'Asia/Ho_Chi_Minh',
  'ho chi minh city': 'Asia/Ho_Chi_Minh',
  vietnam: 'Asia/Ho_Chi_Minh',
  'kuala lumpur': 'Asia/Kuala_Lumpur',
  malaysia: 'Asia/Kuala_Lumpur',
  dubai: 'Asia/Dubai',
  'abu dhabi': 'Asia/Dubai',
  uae: 'Asia/Dubai',
  'tel aviv': 'Asia/Jerusalem',
  jerusalem: 'Asia/Jerusalem',
  israel: 'Asia/Jerusalem',
  riyadh: 'Asia/Riyadh',
  karachi: 'Asia/Karachi',
  lahore: 'Asia/Karachi',
  pakistan: 'Asia/Karachi',
  dhaka: 'Asia/Dhaka',

  sydney: 'Australia/Sydney',
  melbourne: 'Australia/Melbourne',
  brisbane: 'Australia/Brisbane',
  perth: 'Australia/Perth',
  adelaide: 'Australia/Adelaide',
  australia: 'Australia/Sydney',
  auckland: 'Pacific/Auckland',
  wellington: 'Pacific/Auckland',
  'new zealand': 'Pacific/Auckland',

  lagos: 'Africa/Lagos',
  nigeria: 'Africa/Lagos',
  nairobi: 'Africa/Nairobi',
  kenya: 'Africa/Nairobi',
  cairo: 'Africa/Cairo',
  egypt: 'Africa/Cairo',
  'cape town': 'Africa/Johannesburg',
  johannesburg: 'Africa/Johannesburg',
  'south africa': 'Africa/Johannesburg',
  casablanca: 'Africa/Casablanca',
  morocco: 'Africa/Casablanca',
};

const formatterCache = new Map<string, Intl.DateTimeFormat>();

function getFormatter(timeZone: string): Intl.DateTimeFormat {
  const cached = formatterCache.get(timeZone);
  if (cached) return cached;
  const created = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    hour: '2-digit',
    weekday: 'short',
  });
  formatterCache.set(timeZone, created);
  return created;
}

export function isValidTimezone(tz: string): boolean {
  try {
    getFormatter(tz);
    return true;
  } catch {
    return false;
  }
}

function normalizeLocationKey(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function resolveTimezone(location: string | null): string {
  if (!location) return 'UTC';
  const trimmed = location.trim();
  if (!trimmed || trimmed.toUpperCase() === 'UTC') return 'UTC';
  if (trimmed.includes('/') && isValidTimezone(trimmed)) return trimmed;

  const parts = trimmed
    .split(/[,/|]/)
    .map(normalizeLocationKey)
    .filter(Boolean);

  for (const part of parts) {
    if (Object.hasOwn(LOCATION_TIMEZONES, part)) {
      const tz = LOCATION_TIMEZONES[part];
      if (tz && isValidTimezone(tz)) return tz;
    }
  }
  return 'UTC';
}

export function getZonedHourAndIsoDay(
  date: Date,
  timeZone: string
): { hour: number; isoDay: number } {
  const parts = getFormatter(timeZone).formatToParts(date);
  let hour = 0;
  let isoDay = 1;
  for (const part of parts) {
    if (part.type === 'hour') hour = Number.parseInt(part.value, 10) % 24;
    if (part.type === 'weekday') isoDay = WEEKDAY_TO_ISO[part.value] ?? 1;
  }
  return { hour, isoDay };
}
