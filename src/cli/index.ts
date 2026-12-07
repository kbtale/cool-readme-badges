import * as fs from 'node:fs';
import * as path from 'node:path';
import { parseArgs } from 'node:util';
import { fetchUserData, parseGithubData } from '../fetcher/index.js';
import { DEMO_PROFILES, type DemoProfileKey } from '../fetcher/demoProfiles.js';
import {
  evaluateAllBadges,
  filterAndSortBadges,
  type BadgeCurationOptions,
  type BadgeSortBy,
} from '../calculators/index.js';
import { THEME_NAMES } from '../renderer/index.js';
import {
  VALID_COLOR_MODES,
  VALID_OUTPUT_MODES,
  VALID_SORT_BY,
  parseEnumValue,
  parsePositiveInt,
  renderBadgeArtifacts,
  splitBadgeIds,
  type ColorMode,
  type OutputMode,
} from '../config.js';

export interface CliOptions {
  demo?: DemoProfileKey;
  user?: string;
  token?: string;
  theme: string;
  mode: ColorMode;
  columns: number;
  showLocked: boolean;
  showStats: boolean;
  showTiers: boolean;
  outputMode: OutputMode;
  include?: string[];
  exclude?: string[];
  max?: number;
  sort: BadgeSortBy;
  out?: string;
  help: boolean;
}

export const CLI_HELP_TEXT = `Usage: cool-readme-badges [options]

Options:
  --demo <profile>        Use built-in demo profile (indie | maintainer | polyglot | all)
  --user <username>       GitHub username to fetch via GraphQL
  --token <pat>           GitHub token (defaults to GITHUB_TOKEN env var)
  --theme <name>          SVG theme (basic | minimal | retro-pixel | high-contrast | clay | characters | blueprint | sticker)
  --mode <mode>           Color mode (dark | light | auto)
  --columns <n>           Grid column count (default: 6)
  --show-locked           Include locked badges with progress bars
  --hide-stats            Hide key metric captions below each badge card
  --hide-tiers            Hide Bronze, Silver, Gold, and Obsidian tier pills
  --output-mode <mode>    Output mode (grid | individual)
  --include <ids>         Comma-separated badge IDs to include
  --exclude <ids>         Comma-separated badge IDs to exclude
  --max <n>               Maximum number of badges to render
  --sort <order>          Sort order (default | tier | category)
  --out <path>            Output file path (grid) or directory (individual)
  -h, --help              Show this help message
`;

function requireEnum<T extends string>(raw: string | undefined, valid: ReadonlySet<T>, fallback: T, label: string): T {
  return parseEnumValue(raw, valid, fallback, (bad) => {
    throw new Error(`Unknown ${label} "${bad}". Use: ${[...valid].join(', ')}`);
  });
}

function requirePositiveInt(raw: string | undefined, label: string): number | undefined {
  if (raw === undefined) return undefined;
  const parsed = parsePositiveInt(raw);
  if (parsed === null) throw new Error(`Invalid ${label} value "${raw}"`);
  return parsed;
}

function parseRawCliValues(argv: string[]): Record<string, string | boolean | undefined> {
  const parsed = parseArgs({
    args: argv,
    strict: true,
    allowPositionals: false,
    options: {
      demo: { type: 'string' },
      user: { type: 'string' },
      token: { type: 'string' },
      theme: { type: 'string' },
      mode: { type: 'string' },
      columns: { type: 'string' },
      'show-locked': { type: 'boolean' },
      'hide-stats': { type: 'boolean' },
      'hide-tiers': { type: 'boolean' },
      'output-mode': { type: 'string' },
      include: { type: 'string' },
      exclude: { type: 'string' },
      max: { type: 'string' },
      sort: { type: 'string' },
      out: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  return parsed.values;
}

function validateThemeAndDemo(theme: string, demoRaw: string | undefined): void {
  if (demoRaw && !(demoRaw in DEMO_PROFILES)) {
    throw new Error(`Unknown demo profile "${demoRaw}". Use: indie, maintainer, polyglot, all`);
  }
  if (!THEME_NAMES.includes(theme)) {
    throw new Error(`Unknown theme "${theme}". Use: ${THEME_NAMES.join(', ')}`);
  }
}

export function parseCliArgs(argv: string[]): CliOptions {
  const values = parseRawCliValues(argv);
  const str = (key: string) => (typeof values[key] === 'string' ? values[key] : undefined);
  const flag = (key: string) => values[key] === true;

  const demoRaw = str('demo');
  const theme = str('theme') ?? 'clay';
  validateThemeAndDemo(theme, demoRaw);

  const options: CliOptions = {
    theme,
    mode: requireEnum(str('mode'), VALID_COLOR_MODES, 'dark', 'color mode'),
    columns: requirePositiveInt(str('columns'), 'columns') ?? 6,
    showLocked: flag('show-locked'),
    showStats: !flag('hide-stats'),
    showTiers: !flag('hide-tiers'),
    outputMode: requireEnum(str('output-mode'), VALID_OUTPUT_MODES, 'grid', 'output mode'),
    sort: requireEnum(str('sort'), VALID_SORT_BY, 'default', 'sort order'),
    help: flag('help'),
  };

  const user = str('user');
  const token = str('token');
  const out = str('out');
  const includeRaw = str('include');
  const excludeRaw = str('exclude');
  const max = requirePositiveInt(str('max'), 'max');

  if (demoRaw) options.demo = demoRaw as DemoProfileKey;
  if (user) options.user = user;
  if (token) options.token = token;
  if (includeRaw) options.include = splitBadgeIds(includeRaw);
  if (excludeRaw) options.exclude = splitBadgeIds(excludeRaw);
  if (max !== undefined) options.max = max;
  if (out) options.out = out;

  return options;
}

async function resolveProfile(options: CliOptions) {
  if (options.demo) return DEMO_PROFILES[options.demo].profile;
  if (!options.user) {
    throw new Error('Specify either --demo <indie|maintainer|polyglot|all> or --user <username>.');
  }
  const token = options.token || process.env.GITHUB_TOKEN;
  if (!token) {
    throw new Error('Provide --token <pat> or set GITHUB_TOKEN when using --user.');
  }
  return parseGithubData(options.user, await fetchUserData(token, options.user));
}

export async function runCli(argv: string[]): Promise<number> {
  const options = parseCliArgs(argv);
  if (options.help) {
    process.stdout.write(CLI_HELP_TEXT);
    return 0;
  }

  const profile = await resolveProfile(options);
  const curation: BadgeCurationOptions = {
    sortBy: options.sort,
    showLocked: options.showLocked,
    ...(options.include ? { includeBadges: options.include } : {}),
    ...(options.exclude ? { excludeBadges: options.exclude } : {}),
    ...(options.max !== undefined ? { maxBadges: options.max } : {}),
  };
  const selected = filterAndSortBadges(evaluateAllBadges(profile), curation);
  const artifacts = renderBadgeArtifacts(selected, {
    theme: options.theme,
    colorMode: options.mode,
    columns: options.columns,
    showStats: options.showStats,
    showTiers: options.showTiers,
    outputMode: options.outputMode,
  });

  const targetPath = path.resolve(
    options.out || (artifacts.mode === 'individual' ? 'badges' : 'badges.svg')
  );

  if (artifacts.mode === 'individual') {
    fs.mkdirSync(targetPath, { recursive: true });
    const entries = Object.entries(artifacts.files);
    for (const [filename, content] of entries) {
      fs.writeFileSync(path.join(targetPath, filename), content, 'utf-8');
    }
    process.stdout.write(`Generated ${entries.length} badge SVGs in ${targetPath}\n`);
  } else {
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, artifacts.svg, 'utf-8');
    process.stdout.write(`Generated ${selected.length} badges (${options.theme}/${options.mode}) at ${targetPath}\n`);
  }

  return 0;
}
