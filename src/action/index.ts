import * as core from '@actions/core';
import * as github from '@actions/github';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fetchUserData, parseGithubData } from '../fetcher/index.js';
import {
  evaluateAllBadges,
  filterAndSortBadges,
  type BadgeCurationOptions,
  type BadgeSortBy,
} from '../calculators/index.js';
import {
  generateSVG,
  generateIndividualSVGs,
  buildBadgesMarkdown,
  DEFAULT_GRID_CONFIG,
  isValidHexColor,
  type ThemeConfig,
} from '../renderer/index.js';
import { themeRegistry } from '../renderer/themes/index.js';
import { commitAndPush } from './git.js';
import { updateReadmeFile } from './readme.js';

const VALID_COLOR_MODES = new Set(['dark', 'light', 'auto']);
const VALID_SORT_BY = new Set<BadgeSortBy>(['default', 'tier', 'category']);
const VALID_OUTPUT_MODES = new Set(['grid', 'individual']);

export function resolveSafeWorkspacePath(inputPath: string, inputName: string): string {
  const workspaceRoot = path.resolve(process.cwd());
  const resolved = path.resolve(workspaceRoot, inputPath);
  const relative = path.relative(workspaceRoot, resolved);

  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new Error(`${inputName} must stay inside the workspace directory: ${inputPath}`);
  }

  return resolved;
}

function parseBadgeIdList(raw: string): string[] | undefined {
  if (!raw.trim()) {
    return undefined;
  }
  const items = raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  return items.length > 0 ? items : undefined;
}

function parseCustomTheme(rawJson: string): ThemeConfig | undefined {
  if (!rawJson) {
    return undefined;
  }

  try {
    const parsed = JSON.parse(rawJson) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      core.warning('theme_config must be a JSON object. Using default theme colors.');
      return undefined;
    }

    const allowedKeys: Array<keyof ThemeConfig> = [
      'bgColor',
      'textColor',
      'accentColor',
      'borderColor',
      'mutedColor',
    ];
    const validated: ThemeConfig = {};

    for (const key of allowedKeys) {
      const value = parsed[key];
      if (value === undefined) {
        continue;
      }
      if (isValidHexColor(value)) {
        validated[key] = value.trim();
      } else {
        core.warning(`Ignoring invalid hex color for theme_config.${key}.`);
      }
    }

    return validated;
  } catch {
    core.warning(`Invalid theme_config JSON: ${rawJson}. Using defaults.`);
    return undefined;
  }
}

export async function run(): Promise<void> {
  try {
    const token = core.getInput('github_token', { required: true });
    const username = core.getInput('username') || github.context.repo.owner;
    const outputPathInput = core.getInput('output_path') || 'badges.svg';
    const rawTheme = core.getInput('theme') || 'clay';
    const rawColorMode = core.getInput('color_mode') || 'dark';
    const rawColumns = core.getInput('columns') || '4';
    const themeConfigJson = core.getInput('theme_config');
    const includeBadgesInput = core.getInput('include_badges');
    const excludeBadgesInput = core.getInput('exclude_badges');
    const maxBadgesInput = core.getInput('max_badges');
    const rawSortBy = core.getInput('sort_by') || 'default';
    const showLockedInput = core.getInput('show_locked') || 'false';
    const showStatsInput = core.getInput('show_stats') || 'true';
    const showTiersInput = core.getInput('show_tiers') || 'true';
    const rawOutputMode = core.getInput('output_mode') || 'grid';
    const readmePathInput = core.getInput('readme_path');
    const commitChangesInput = core.getInput('commit_changes') || 'true';
    const commitMessage = core.getInput('commit_message') || 'chore(badges): update badges';

    const absoluteOutputPath = resolveSafeWorkspacePath(outputPathInput, 'output_path');
    const absoluteReadmePath = readmePathInput
      ? resolveSafeWorkspacePath(readmePathInput, 'readme_path')
      : undefined;

    let theme = rawTheme;
    if (!themeRegistry[theme]) {
      core.warning(`Unknown theme "${rawTheme}". Falling back to "clay".`);
      theme = 'clay';
    }

    let colorMode = rawColorMode;
    if (!VALID_COLOR_MODES.has(colorMode)) {
      core.warning(`Unknown color_mode "${rawColorMode}". Falling back to "dark".`);
      colorMode = 'dark';
    }

    let sortBy: BadgeSortBy = 'default';
    if (VALID_SORT_BY.has(rawSortBy as BadgeSortBy)) {
      sortBy = rawSortBy as BadgeSortBy;
    } else {
      core.warning(`Unknown sort_by "${rawSortBy}". Falling back to "default".`);
    }

    let outputMode: 'grid' | 'individual' = 'grid';
    if (VALID_OUTPUT_MODES.has(rawOutputMode)) {
      outputMode = rawOutputMode as 'grid' | 'individual';
    } else {
      core.warning(`Unknown output_mode "${rawOutputMode}". Falling back to "grid".`);
    }

    const parsedColumns = Number.parseInt(rawColumns, 10);
    const columns =
      Number.isFinite(parsedColumns) && parsedColumns > 0
        ? parsedColumns
        : DEFAULT_GRID_CONFIG.columns;
    if (!Number.isFinite(parsedColumns) || parsedColumns <= 0) {
      core.warning(`Invalid columns "${rawColumns}". Falling back to ${DEFAULT_GRID_CONFIG.columns}.`);
    }

    let maxBadges: number | undefined;
    if (maxBadgesInput.trim()) {
      const parsedMax = Number.parseInt(maxBadgesInput, 10);
      if (Number.isFinite(parsedMax) && parsedMax > 0) {
        maxBadges = parsedMax;
      } else {
        core.warning(`Invalid max_badges "${maxBadgesInput}". Ignoring limit.`);
      }
    }

    const includeBadges = parseBadgeIdList(includeBadgesInput);
    const excludeBadges = parseBadgeIdList(excludeBadgesInput);
    const showLocked = showLockedInput.trim().toLowerCase() === 'true';
    const showStats = showStatsInput.trim().toLowerCase() !== 'false';
    const showTiers = showTiersInput.trim().toLowerCase() !== 'false';
    const customTheme = parseCustomTheme(themeConfigJson);

    core.info(`Fetching data for ${username || 'repository owner'}...`);
    const rawData = await fetchUserData(token, username);
    const profile = parseGithubData(username, rawData);

    core.info('Evaluating badges...');
    const allEvaluations = evaluateAllBadges(profile);
    const curationOptions: BadgeCurationOptions = {
      sortBy,
      showLocked,
      ...(includeBadges ? { includeBadges } : {}),
      ...(excludeBadges ? { excludeBadges } : {}),
      ...(maxBadges !== undefined ? { maxBadges } : {}),
    };
    const selectedBadges = filterAndSortBadges(allEvaluations, curationOptions);

    const filesToStage: string[] = [];

    if (outputMode === 'individual') {
      const outputDir = absoluteOutputPath.endsWith('.svg')
        ? path.dirname(absoluteOutputPath)
        : absoluteOutputPath;

      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      const individualSvgs = generateIndividualSVGs(selectedBadges, theme, colorMode, customTheme, {
        ...DEFAULT_GRID_CONFIG,
        columns: 1,
        showStats,
        showTiers,
      });

      const entries = Object.entries(individualSvgs);
      if (entries.length === 0) {
        const emptyPath = path.join(outputDir, 'empty.svg');
        fs.writeFileSync(emptyPath, generateSVG([], theme, colorMode, customTheme), 'utf-8');
        filesToStage.push(path.relative(process.cwd(), emptyPath));
      } else {
        for (const [filename, svgContent] of entries) {
          const targetFile = path.join(outputDir, filename);
          fs.writeFileSync(targetFile, svgContent, 'utf-8');
          filesToStage.push(path.relative(process.cwd(), targetFile));
        }
      }

      core.info(`Saved ${entries.length} individual badge SVGs to ${outputDir}`);
    } else {
      core.info(`Rendering SVG with theme: ${theme} (${colorMode})...`);
      const svg = generateSVG(selectedBadges, theme, colorMode, customTheme, {
        ...DEFAULT_GRID_CONFIG,
        columns,
        showStats,
        showTiers,
      });

      const dir = path.dirname(absoluteOutputPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(absoluteOutputPath, svg, 'utf-8');
      filesToStage.push(path.relative(process.cwd(), absoluteOutputPath));
      core.info(`Successfully saved badges to ${absoluteOutputPath}`);
    }

    if (absoluteReadmePath) {
      const relativeOutput = path.relative(path.dirname(absoluteReadmePath), absoluteOutputPath);
      const markdownSnippet = buildBadgesMarkdown(
        outputMode,
        relativeOutput,
        selectedBadges.map((b) => b.id)
      );
      const readmeResult = updateReadmeFile(absoluteReadmePath, markdownSnippet);
      if (readmeResult.updated) {
        filesToStage.push(path.relative(process.cwd(), absoluteReadmePath));
        core.info(
          readmeResult.appended
            ? `Appended badges block to ${absoluteReadmePath}`
            : `Updated badges block in ${absoluteReadmePath}`
        );
      }
    }

    const shouldCommit =
      process.env.DRY_RUN !== 'true' && commitChangesInput.trim().toLowerCase() !== 'false';

    if (!shouldCommit) {
      core.info('Skipping git commit and push.');
    } else {
      await commitAndPush(filesToStage, commitMessage);
    }

    core.setOutput('svg_path', absoluteOutputPath);
    core.setOutput('badge_count', String(selectedBadges.length));
  } catch (error) {
    if (error instanceof Error) {
      core.setFailed(error.message);
    } else {
      core.setFailed('An unknown error occurred while running the action.');
    }
  }
}
