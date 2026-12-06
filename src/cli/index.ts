import * as fs from 'node:fs';
import * as path from 'node:path';
import { fetchUserData, parseGithubData } from '../fetcher/index.js';
import { DEMO_PROFILES, type DemoProfileKey } from '../fetcher/demoProfiles.js';
import {
  evaluateAllBadges,
  filterAndSortBadges,
  type BadgeCurationOptions,
  type BadgeSortBy,
} from '../calculators/index.js';
import {
  DEFAULT_GRID_CONFIG,
  THEME_NAMES,
  generateIndividualSVGs,
  generateSVG,
} from '../renderer/index.js';

export interface CliOptions {
  demo?: DemoProfileKey;
  user?: string;
  token?: string;
  theme: string;
  mode: 'dark' | 'light' | 'auto';
  columns: number;
  showLocked: boolean;
  showStats: boolean;
  showTiers: boolean;
  outputMode: 'grid' | 'individual';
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
  --columns <n>           Grid column count (default: 4)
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

function splitList(value: string): string[] {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

const VALUE_OPTIONS = new Set([
  '--demo',
  '--user',
  '--token',
  '--theme',
  '--mode',
  '--columns',
  '--output-mode',
  '--include',
  '--exclude',
  '--max',
  '--sort',
  '--out',
]);

export function parseCliArgs(argv: string[]): CliOptions {
  const options: CliOptions = {
    theme: 'clay',
    mode: 'dark',
    columns: 4,
    showLocked: false,
    showStats: true,
    showTiers: true,
    outputMode: 'grid',
    sort: 'default',
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg === '-h' || arg === '--help') {
      options.help = true;
      continue;
    }
    if (arg === '--show-locked') {
      options.showLocked = true;
      continue;
    }
    if (arg === '--hide-stats') {
      options.showStats = false;
      continue;
    }
    if (arg === '--hide-tiers') {
      options.showTiers = false;
      continue;
    }

    if (!VALUE_OPTIONS.has(arg)) {
      throw new Error(`Unknown option: ${arg}`);
    }

    const next = argv[i + 1];
    if (!next || next.startsWith('-')) {
      throw new Error(`Missing value for option ${arg}`);
    }

    switch (arg) {
      case '--demo': {
        if (!(next in DEMO_PROFILES)) {
          throw new Error(`Unknown demo profile "${next}". Use: indie, maintainer, polyglot, all`);
        }
        options.demo = next as DemoProfileKey;
        i++;
        break;
      }
      case '--user':
        options.user = next;
        i++;
        break;
      case '--token':
        options.token = next;
        i++;
        break;
      case '--theme':
        if (!THEME_NAMES.includes(next)) {
          throw new Error(`Unknown theme "${next}". Use: ${THEME_NAMES.join(', ')}`);
        }
        options.theme = next;
        i++;
        break;
      case '--mode':
        if (next !== 'dark' && next !== 'light' && next !== 'auto') {
          throw new Error(`Unknown color mode "${next}". Use: dark, light, auto`);
        }
        options.mode = next;
        i++;
        break;
      case '--columns': {
        const parsed = Number.parseInt(next, 10);
        if (!Number.isFinite(parsed) || parsed <= 0) {
          throw new Error(`Invalid columns value "${next}"`);
        }
        options.columns = parsed;
        i++;
        break;
      }
      case '--output-mode':
        if (next !== 'grid' && next !== 'individual') {
          throw new Error(`Unknown output mode "${next}". Use: grid, individual`);
        }
        options.outputMode = next;
        i++;
        break;
      case '--include':
        options.include = splitList(next);
        i++;
        break;
      case '--exclude':
        options.exclude = splitList(next);
        i++;
        break;
      case '--max': {
        const parsed = Number.parseInt(next, 10);
        if (!Number.isFinite(parsed) || parsed <= 0) {
          throw new Error(`Invalid max value "${next}"`);
        }
        options.max = parsed;
        i++;
        break;
      }
      case '--sort':
        if (next !== 'default' && next !== 'tier' && next !== 'category') {
          throw new Error(`Unknown sort order "${next}". Use: default, tier, category`);
        }
        options.sort = next;
        i++;
        break;
      case '--out':
        options.out = next;
        i++;
        break;
      default:
        throw new Error(`Unknown option: ${arg}`);
    }
  }

  return options;
}

export async function runCli(argv: string[]): Promise<number> {
  const options = parseCliArgs(argv);

  if (options.help) {
    process.stdout.write(CLI_HELP_TEXT);
    return 0;
  }

  let profile;
  if (options.demo) {
    profile = DEMO_PROFILES[options.demo].profile;
  } else if (options.user) {
    const token = options.token || process.env.GITHUB_TOKEN;
    if (!token) {
      throw new Error('Provide --token <pat> or set GITHUB_TOKEN when using --user.');
    }
    const raw = await fetchUserData(token, options.user);
    profile = parseGithubData(options.user, raw);
  } else {
    throw new Error('Specify either --demo <indie|maintainer|polyglot|all> or --user <username>.');
  }

  const evaluations = evaluateAllBadges(profile);
  const curation: BadgeCurationOptions = {
    sortBy: options.sort,
    showLocked: options.showLocked,
    ...(options.include ? { includeBadges: options.include } : {}),
    ...(options.exclude ? { excludeBadges: options.exclude } : {}),
    ...(options.max !== undefined ? { maxBadges: options.max } : {}),
  };
  const selected = filterAndSortBadges(evaluations, curation);

  const defaultOut = options.outputMode === 'individual' ? 'badges' : 'badges.svg';
  const targetPath = path.resolve(options.out || defaultOut);

  if (options.outputMode === 'individual') {
    if (!fs.existsSync(targetPath)) {
      fs.mkdirSync(targetPath, { recursive: true });
    }
    const svgs = generateIndividualSVGs(selected, options.theme, options.mode, undefined, {
      ...DEFAULT_GRID_CONFIG,
      columns: 1,
      showStats: options.showStats,
      showTiers: options.showTiers,
    });
    const entries = Object.entries(svgs);
    for (const [filename, content] of entries) {
      fs.writeFileSync(path.join(targetPath, filename), content, 'utf-8');
    }
    process.stdout.write(`Generated ${entries.length} badge SVGs in ${targetPath}\n`);
  } else {
    const dir = path.dirname(targetPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const svg = generateSVG(selected, options.theme, options.mode, undefined, {
      ...DEFAULT_GRID_CONFIG,
      columns: options.columns,
      showStats: options.showStats,
      showTiers: options.showTiers,
    });
    fs.writeFileSync(targetPath, svg, 'utf-8');
    process.stdout.write(`Generated ${selected.length} badges (${options.theme}/${options.mode}) at ${targetPath}\n`);
  }

  return 0;
}
