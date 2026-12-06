import type { BadgeSortBy } from '@engine/calculators/types.js';
import type { ThemeConfig } from '@engine/renderer/index.js';

export interface StudioExportConfig {
  username: string;
  theme: string;
  colorMode: 'dark' | 'light' | 'auto';
  columns: number;
  sortBy: BadgeSortBy;
  showLocked: boolean;
  showStats: boolean;
  showTiers: boolean;
  outputMode: 'grid' | 'individual';
  maxBadges: number | null;
  excludeBadges: string[];
  customTheme: ThemeConfig;
  injectReadme: boolean;
}

export function generateWorkflowYaml(config: StudioExportConfig): string {
  const withLines: string[] = [
    `          github_token: \${{ secrets.GITHUB_TOKEN }}`,
    `          theme: '${config.theme}'`,
    `          color_mode: '${config.colorMode}'`,
  ];

  if (config.columns !== 6) {
    withLines.push(`          columns: '${config.columns}'`);
  }
  if (config.sortBy !== 'default') {
    withLines.push(`          sort_by: '${config.sortBy}'`);
  }
  if (config.showLocked) {
    withLines.push(`          show_locked: 'true'`);
  }
  if (!config.showStats) {
    withLines.push(`          show_stats: 'false'`);
  }
  if (!config.showTiers) {
    withLines.push(`          show_tiers: 'false'`);
  }
  if (config.outputMode === 'individual') {
    withLines.push(`          output_mode: 'individual'`);
    withLines.push(`          output_path: 'badges'`);
  }
  if (config.maxBadges !== null && config.maxBadges > 0) {
    withLines.push(`          max_badges: '${config.maxBadges}'`);
  }
  if (config.excludeBadges.length > 0) {
    withLines.push(`          exclude_badges: '${config.excludeBadges.join(',')}'`);
  }
  if (Object.keys(config.customTheme).length > 0) {
    withLines.push(`          theme_config: '${JSON.stringify(config.customTheme)}'`);
  }
  if (config.injectReadme) {
    withLines.push(`          readme_path: 'README.md'`);
  }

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

export function buildGithubNewWorkflowUrl(
  username: string,
  workflowYaml: string,
  branch = 'main'
): string {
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
  const params = new URLSearchParams({
    name: cleanUser,
    visibility: 'public',
    readme: '1',
  });
  return `https://github.com/new?${params.toString()}`;
}

export function buildGithubEditReadmeUrl(username: string): string {
  const cleanUser = username.trim().replace(/^@/, '') || 'your-username';
  return `https://github.com/${encodeURIComponent(cleanUser)}/${encodeURIComponent(cleanUser)}/edit/main/README.md`;
}

export function buildGithubActionsUrl(username: string): string {
  const cleanUser = username.trim().replace(/^@/, '') || 'your-username';
  return `https://github.com/${encodeURIComponent(cleanUser)}/${encodeURIComponent(cleanUser)}/actions`;
}

export function generateReadmeSnippet(config: StudioExportConfig): string {
  if (config.injectReadme) {
    return `<!-- COOL-BADGES:START -->
<!-- COOL-BADGES:END -->`;
  }

  if (config.outputMode === 'individual') {
    return `<p align="center">
  <img src="./badges/starMagnet.svg" alt="Star Magnet" />
  <img src="./badges/mergeMaster.svg" alt="Merge Master" />
</p>`;
  }

  return `<p align="center">
  <img src="./badges.svg" alt="GitHub Achievement Badges" />
</p>`;
}

export function generateCliCommand(config: StudioExportConfig): string {
  const args = [
    'npx cool-readme-badges',
    `--user ${config.username || 'your-username'}`,
    `--theme ${config.theme}`,
    `--mode ${config.colorMode}`,
  ];

  if (config.columns !== 6) {
    args.push(`--columns ${config.columns}`);
  }
  if (config.sortBy !== 'default') {
    args.push(`--sort ${config.sortBy}`);
  }
  if (config.showLocked) {
    args.push('--show-locked');
  }
  if (!config.showStats) {
    args.push('--hide-stats');
  }
  if (!config.showTiers) {
    args.push('--hide-tiers');
  }
  if (config.outputMode === 'individual') {
    args.push('--output-mode individual --out badges');
  }
  if (config.maxBadges !== null && config.maxBadges > 0) {
    args.push(`--max ${config.maxBadges}`);
  }
  if (config.excludeBadges.length > 0) {
    args.push(`--exclude ${config.excludeBadges.join(',')}`);
  }

  return args.join(' ');
}
