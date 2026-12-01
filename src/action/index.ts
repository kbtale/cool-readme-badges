import * as core from '@actions/core';
import * as github from '@actions/github';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fetchUserData, parseGithubData } from '../fetcher/index.js';
import { calculateAllBadges } from '../calculators/index.js';
import { generateSVG, DEFAULT_GRID_CONFIG, isValidHexColor, type ThemeConfig } from '../renderer/index.js';
import { themeRegistry } from '../renderer/themes/index.js';
import { commitAndPush } from './git.js';

const VALID_COLOR_MODES = new Set(['dark', 'light', 'auto']);

export function resolveSafeWorkspacePath(inputPath: string, inputName: string): string {
  const workspaceRoot = path.resolve(process.cwd());
  const resolved = path.resolve(workspaceRoot, inputPath);
  const relative = path.relative(workspaceRoot, resolved);

  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new Error(`${inputName} must stay inside the workspace directory: ${inputPath}`);
  }

  return resolved;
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
    const rawTheme = core.getInput('theme') || 'basic';
    const rawColorMode = core.getInput('color_mode') || 'dark';
    const rawColumns = core.getInput('columns') || '4';
    const themeConfigJson = core.getInput('theme_config');
    const commitChangesInput = core.getInput('commit_changes') || 'true';
    const commitMessage = core.getInput('commit_message') || 'chore(badges): update badges';

    const absolutePath = resolveSafeWorkspacePath(outputPathInput, 'output_path');

    let theme = rawTheme;
    if (!themeRegistry[theme]) {
      core.warning(`Unknown theme "${rawTheme}". Falling back to "basic".`);
      theme = 'basic';
    }

    let colorMode = rawColorMode;
    if (!VALID_COLOR_MODES.has(colorMode)) {
      core.warning(`Unknown color_mode "${rawColorMode}". Falling back to "dark".`);
      colorMode = 'dark';
    }

    const parsedColumns = Number.parseInt(rawColumns, 10);
    const columns = Number.isFinite(parsedColumns) && parsedColumns > 0 ? parsedColumns : DEFAULT_GRID_CONFIG.columns;
    if (!Number.isFinite(parsedColumns) || parsedColumns <= 0) {
      core.warning(`Invalid columns "${rawColumns}". Falling back to ${DEFAULT_GRID_CONFIG.columns}.`);
    }

    const customTheme = parseCustomTheme(themeConfigJson);

    core.info(`Fetching data for ${username || 'repository owner'}...`);
    const rawData = await fetchUserData(token, username);
    const profile = parseGithubData(username, rawData);

    core.info('Calculating badges...');
    const earnedBadgeIds = calculateAllBadges(profile);

    core.info(`Rendering SVG with theme: ${theme} (${colorMode})...`);
    const svg = generateSVG(earnedBadgeIds, theme, colorMode, customTheme, {
      ...DEFAULT_GRID_CONFIG,
      columns,
    });

    const dir = path.dirname(absolutePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(absolutePath, svg, 'utf-8');

    core.info(`Successfully saved badges to ${absolutePath}`);

    const shouldCommit =
      process.env.DRY_RUN !== 'true' && commitChangesInput.trim().toLowerCase() !== 'false';

    if (!shouldCommit) {
      core.info('Skipping git commit and push.');
    } else {
      const relativeOutputPath = path.relative(process.cwd(), absolutePath);
      await commitAndPush(relativeOutputPath, commitMessage);
    }

    core.setOutput('svg_path', absolutePath);
  } catch (error) {
    if (error instanceof Error) {
      core.setFailed(error.message);
    } else {
      core.setFailed('An unknown error occurred while running the action.');
    }
  }
}
