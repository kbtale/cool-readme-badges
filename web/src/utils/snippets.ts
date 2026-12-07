import type { BadgeSortBy } from '@engine/calculators/types.js';
import type { ColorMode, OutputMode } from '@engine/config.js';
import type { ThemeConfig } from '@engine/renderer/index.js';

export interface StudioExportConfig {
  username: string;
  theme: string;
  colorMode: ColorMode;
  columns: number;
  sortBy: BadgeSortBy;
  showLocked: boolean;
  showStats: boolean;
  showTiers: boolean;
  outputMode: OutputMode;
  maxBadges: number | null;
  excludeBadges: string[];
  customTheme: ThemeConfig;
  injectReadme: boolean;
}

function collectOptionalEntries(pairs: ReadonlyArray<readonly [boolean, string]>): string[] {
  return pairs.filter(([enabled]) => enabled).map(([, value]) => value);
}

export function generateWorkflowYaml(config: StudioExportConfig): string {
  const withLines = [
    `          github_token: \${{ secrets.GITHUB_TOKEN }}`,
    `          theme: '${config.theme}'`,
    `          color_mode: '${config.colorMode}'`,
    ...collectOptionalEntries([
      [config.columns !== 6, `          columns: '${config.columns}'`],
      [config.sortBy !== 'default', `          sort_by: '${config.sortBy}'`],
      [config.showLocked, `          show_locked: 'true'`],
      [!config.showStats, `          show_stats: 'false'`],
      [!config.showTiers, `          show_tiers: 'false'`],
      [config.outputMode === 'individual', `          output_mode: 'individual'\n          output_path: 'badges'`],
      [config.maxBadges !== null && config.maxBadges > 0, `          max_badges: '${config.maxBadges ?? ''}'`],
      [config.excludeBadges.length > 0, `          exclude_badges: '${config.excludeBadges.join(',')}'`],
      [Object.keys(config.customTheme).length > 0, `          theme_config: '${JSON.stringify(config.customTheme)}'`],
      [config.injectReadme, `          readme_path: 'README.md'`],
    ]),
  ];

  return `name: Update README Badges

on:
  push:
    paths:
      - '.github/workflows/badges.yml'
  schedule:
    - cron: '0 0 * * *'
  workflow_dispatch:

permissions:
  contents: write

jobs:
  update-badges:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Generate Cool Readme Badges
        uses: kbtale/cool-readme-badges@v1
        with:
${withLines.join('\n')}`;
}

export function buildGithubNewWorkflowUrl(username: string, workflowYaml: string, branch = 'main'): string {
  const cleanUser = username.trim().replace(/^@/, '') || 'your-username';
  const cleanBranch = branch.trim() || 'main';
  const params = new URLSearchParams({
    filename: '.github/workflows/badges.yml',
    value: workflowYaml,
    message: 'Add Cool Readme Badges',
  });
  return `https://github.com/${encodeURIComponent(cleanUser)}/${encodeURIComponent(cleanUser)}/new/${encodeURIComponent(cleanBranch)}?${params.toString()}`;
}

export function buildGithubCreateProfileRepoUrl(username: string): string {
  const cleanUser = username.trim().replace(/^@/, '') || 'your-username';
  const params = new URLSearchParams({ name: cleanUser, visibility: 'public', readme: '1' });
  return `https://github.com/new?${params.toString()}`;
}

export function generateCliCommand(config: StudioExportConfig): string {
  return [
    'npx cool-readme-badges',
    `--user ${config.username || 'your-username'}`,
    `--theme ${config.theme}`,
    `--mode ${config.colorMode}`,
    ...collectOptionalEntries([
      [config.columns !== 6, `--columns ${config.columns}`],
      [config.sortBy !== 'default', `--sort ${config.sortBy}`],
      [config.showLocked, '--show-locked'],
      [!config.showStats, '--hide-stats'],
      [!config.showTiers, '--hide-tiers'],
      [config.outputMode === 'individual', '--output-mode individual --out badges'],
      [config.maxBadges !== null && config.maxBadges > 0, `--max ${config.maxBadges ?? ''}`],
      [config.excludeBadges.length > 0, `--exclude ${config.excludeBadges.join(',')}`],
    ]),
  ].join(' ');
}
