import * as core from '@actions/core';
import * as github from '@actions/github';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fetchUserData, parseGithubData } from '../fetcher/index.js';
import {
  evaluateAllBadges,
  filterAndSortBadges,
  type BadgeCurationOptions,
} from '../calculators/index.js';
import {
  DEFAULT_GRID_CONFIG,
  buildBadgesMarkdown,
  type ThemeConfig,
} from '../renderer/index.js';
import {
  VALID_COLOR_MODES,
  VALID_OUTPUT_MODES,
  VALID_SORT_BY,
  parseEnumValue,
  parsePositiveInt,
  renderBadgeArtifacts,
  resolveThemeName,
  sanitizeThemeConfig,
  splitBadgeIds,
  type RenderedArtifacts,
} from '../config.js';
import { commitAndPush } from './git.js';
import { updateReadmeFile } from './readme.js';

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
  if (!rawJson) return undefined;
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      core.warning('theme_config must be a JSON object. Using default theme colors.');
      return undefined;
    }
    return sanitizeThemeConfig(parsed as Record<string, unknown>, (key) => {
      core.warning(`Ignoring invalid hex color for theme_config.${key}.`);
    });
  } catch {
    core.warning(`Invalid theme_config JSON: ${rawJson}. Using defaults.`);
    return undefined;
  }
}

function writeArtifacts(artifacts: RenderedArtifacts, absoluteOutputPath: string): string[] {
  if (artifacts.mode === 'individual') {
    const outputDir = absoluteOutputPath.endsWith('.svg')
      ? path.dirname(absoluteOutputPath)
      : absoluteOutputPath;
    fs.mkdirSync(outputDir, { recursive: true });
    const entries = Object.entries(artifacts.files);
    const staged: string[] = [];
    for (const [filename, content] of entries) {
      const target = path.join(outputDir, filename);
      fs.writeFileSync(target, content, 'utf-8');
      staged.push(path.relative(process.cwd(), target));
    }
    core.info(`Saved ${entries.length} individual badge SVGs to ${outputDir}`);
    return staged;
  }

  fs.mkdirSync(path.dirname(absoluteOutputPath), { recursive: true });
  fs.writeFileSync(absoluteOutputPath, artifacts.svg, 'utf-8');
  core.info(`Successfully saved badges to ${absoluteOutputPath}`);
  return [path.relative(process.cwd(), absoluteOutputPath)];
}

function parseBoolInput(name: string, defaultValue: boolean): boolean {
  const raw = core.getInput(name).trim().toLowerCase();
  if (!raw) return defaultValue;
  return defaultValue ? raw !== 'false' : raw === 'true';
}

function readNumericInputs() {
  const rawColumns = core.getInput('columns') || '6';
  const parsedCols = parsePositiveInt(rawColumns);
  if (parsedCols === null) {
    core.warning(`Invalid columns "${rawColumns}". Falling back to ${DEFAULT_GRID_CONFIG.columns}.`);
  }

  const maxInput = core.getInput('max_badges').trim();
  const parsedMax = maxInput ? parsePositiveInt(maxInput) : null;
  if (maxInput && parsedMax === null) {
    core.warning(`Invalid max_badges "${maxInput}". Ignoring limit.`);
  }

  return {
    columns: parsedCols ?? DEFAULT_GRID_CONFIG.columns,
    maxBadges: parsedMax ?? undefined,
  };
}

function readRenderStyleInputs() {
  return {
    theme: resolveThemeName(core.getInput('theme') || 'clay', 'clay', (bad) => {
      core.warning(`Unknown theme "${bad}". Falling back to "clay".`);
    }),
    colorMode: parseEnumValue(core.getInput('color_mode') || 'dark', VALID_COLOR_MODES, 'dark', (bad) => {
      core.warning(`Unknown color_mode "${bad}". Falling back to "dark".`);
    }),
    sortBy: parseEnumValue(core.getInput('sort_by') || 'default', VALID_SORT_BY, 'default', (bad) => {
      core.warning(`Unknown sort_by "${bad}". Falling back to "default".`);
    }),
    outputMode: parseEnumValue(core.getInput('output_mode') || 'grid', VALID_OUTPUT_MODES, 'grid', (bad) => {
      core.warning(`Unknown output_mode "${bad}". Falling back to "grid".`);
    }),
    customTheme: parseCustomTheme(core.getInput('theme_config')),
  };
}

function readActionConfig() {
  const includeBadges = splitBadgeIds(core.getInput('include_badges'));
  const excludeBadges = splitBadgeIds(core.getInput('exclude_badges'));
  const readmePathInput = core.getInput('readme_path');

  return {
    ...readNumericInputs(),
    ...readRenderStyleInputs(),
    token: core.getInput('github_token', { required: true }),
    username: core.getInput('username') || github.context.repo.owner,
    absoluteOutputPath: resolveSafeWorkspacePath(
      core.getInput('output_path') || 'badges.svg',
      'output_path'
    ),
    absoluteReadmePath: readmePathInput
      ? resolveSafeWorkspacePath(readmePathInput, 'readme_path')
      : undefined,
    includeBadges: includeBadges.length > 0 ? includeBadges : undefined,
    excludeBadges: excludeBadges.length > 0 ? excludeBadges : undefined,
    showLocked: parseBoolInput('show_locked', false),
    showStats: parseBoolInput('show_stats', true),
    showTiers: parseBoolInput('show_tiers', true),
    shouldCommit: process.env.DRY_RUN !== 'true' && parseBoolInput('commit_changes', true),
    commitMessage: core.getInput('commit_message') || 'chore(badges): update badges',
  };
}

function syncActionReadme(
  cfg: ReturnType<typeof readActionConfig>,
  badgeIds: string[],
  filesToStage: string[]
): void {
  if (!cfg.absoluteReadmePath) return;
  const relativeOutput = path.relative(path.dirname(cfg.absoluteReadmePath), cfg.absoluteOutputPath);
  const snippet = buildBadgesMarkdown(cfg.outputMode, relativeOutput, badgeIds);
  const readmeResult = updateReadmeFile(cfg.absoluteReadmePath, snippet);
  if (!readmeResult.updated) return;

  filesToStage.push(path.relative(process.cwd(), cfg.absoluteReadmePath));
  core.info(
    readmeResult.appended
      ? `Appended badges block to ${cfg.absoluteReadmePath}`
      : `Updated badges block in ${cfg.absoluteReadmePath}`
  );
}

export async function run(): Promise<void> {
  try {
    const cfg = readActionConfig();
    core.info(`Fetching data for ${cfg.username || 'repository owner'}...`);
    const profile = parseGithubData(cfg.username, await fetchUserData(cfg.token, cfg.username));

    const curation: BadgeCurationOptions = {
      sortBy: cfg.sortBy,
      showLocked: cfg.showLocked,
      ...(cfg.includeBadges ? { includeBadges: cfg.includeBadges } : {}),
      ...(cfg.excludeBadges ? { excludeBadges: cfg.excludeBadges } : {}),
      ...(cfg.maxBadges !== undefined ? { maxBadges: cfg.maxBadges } : {}),
    };
    const selectedBadges = filterAndSortBadges(evaluateAllBadges(profile), curation);
    const artifacts = renderBadgeArtifacts(selectedBadges, {
      theme: cfg.theme,
      colorMode: cfg.colorMode,
      columns: cfg.columns,
      showStats: cfg.showStats,
      showTiers: cfg.showTiers,
      outputMode: cfg.outputMode,
      ...(cfg.customTheme ? { customTheme: cfg.customTheme } : {}),
    });

    const filesToStage = writeArtifacts(artifacts, cfg.absoluteOutputPath);
    syncActionReadme(cfg, artifacts.badgeIds, filesToStage);

    if (cfg.shouldCommit) {
      await commitAndPush(filesToStage, cfg.commitMessage);
    } else {
      core.info('Skipping git commit and push.');
    }

    core.setOutput('svg_path', cfg.absoluteOutputPath);
    core.setOutput('badge_count', String(selectedBadges.length));
  } catch (error) {
    core.setFailed(
      error instanceof Error ? error.message : 'An unknown error occurred while running the action.'
    );
  }
}
