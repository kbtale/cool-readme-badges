import { fetchUserData, parseGithubData } from '../fetcher/index.js';
import { fetchPublicGithubProfile } from '../fetcher/restFallback.js';
import type { DeveloperProfile } from '../fetcher/types.js';
import {
  evaluateAllBadges,
  filterAndSortBadges,
  type BadgeCurationOptions,
} from '../calculators/index.js';
import {
  DEFAULT_GRID_CONFIG,
  buildBadgesMarkdown,
  generateIndividualSVGs,
  generateSVG,
  hasReadmeBadgeMarkers,
  injectReadmeBadges,
  parseReadmeBadgeConfig,
  removeReadmeBadges,
  type SavedBadgeConfig,
} from '../renderer/index.js';
import {
  commitRepoChanges,
  getRepoFile,
  getRepoMetadata,
  listRepoDirectoryFiles,
  type RepoFileChange,
} from './client.js';
import {
  normalizeSyncConfig,
  toCompactSavedConfig,
  type NormalizedBadgeSyncConfig,
} from './config.js';

export type SyncMode = 'install' | 'update' | 'cron';

export interface SyncUserBadgesResult {
  status: 'updated' | 'unchanged' | 'skipped_no_repo' | 'skipped_no_markers';
  repoUrl: string;
  badgeCount: number;
  config: NormalizedBadgeSyncConfig;
}

export interface RemoveUserBadgesResult {
  status: 'removed' | 'unchanged' | 'skipped_no_repo';
  repoUrl: string;
}

export interface InspectInstallationResult {
  hasProfileRepo: boolean;
  defaultBranch: string;
  badgesInstalled: boolean;
  savedConfig: SavedBadgeConfig | null;
}

export async function inspectUserInstallation(
  token: string,
  username: string
): Promise<InspectInstallationResult> {
  const repo = await getRepoMetadata(token, username, username);
  if (!repo) {
    return {
      hasProfileRepo: false,
      defaultBranch: 'main',
      badgesInstalled: false,
      savedConfig: null,
    };
  }

  const readme = await getRepoFile(token, username, username, 'README.md', repo.defaultBranch);
  const content = readme?.content ?? '';
  return {
    hasProfileRepo: true,
    defaultBranch: repo.defaultBranch,
    badgesInstalled: hasReadmeBadgeMarkers(content),
    savedConfig: parseReadmeBadgeConfig(content),
  };
}

async function loadProfileForSync(
  username: string,
  token: string,
  dataToken?: string
): Promise<DeveloperProfile> {
  const candidates = [dataToken, token, process.env.GITHUB_PREVIEW_TOKEN?.trim()].filter(
    (value, index, list): value is string => Boolean(value) && list.indexOf(value) === index
  );

  for (const candidateToken of candidates) {
    try {
      const rawData = await fetchUserData(candidateToken, username);
      if (rawData.user) {
        return parseGithubData(username, rawData);
      }
    } catch {
      continue;
    }
  }

  const fallback = await fetchPublicGithubProfile(username);
  return fallback.profile;
}

export async function syncUserBadges(options: {
  token: string;
  dataToken?: string;
  username: string;
  config?: SavedBadgeConfig | null;
  mode: SyncMode;
}): Promise<SyncUserBadgesResult> {
  const { token, dataToken, username, mode } = options;
  const repoUrl = `https://github.com/${username}/${username}`;

  const repo = await getRepoMetadata(token, username, username);
  if (!repo) {
    return {
      status: 'skipped_no_repo',
      repoUrl,
      badgeCount: 0,
      config: normalizeSyncConfig(options.config),
    };
  }

  const branch = repo.defaultBranch;
  const readmeFile = await getRepoFile(token, username, username, 'README.md', branch);
  const currentReadme = readmeFile?.content ?? '';

  if (mode === 'cron' && !hasReadmeBadgeMarkers(currentReadme)) {
    return {
      status: 'skipped_no_markers',
      repoUrl,
      badgeCount: 0,
      config: normalizeSyncConfig(options.config),
    };
  }

  const storedConfig = parseReadmeBadgeConfig(currentReadme);
  const effectiveConfig = normalizeSyncConfig(
    mode === 'cron' ? storedConfig : (options.config ?? storedConfig)
  );

  const profile = await loadProfileForSync(username, token, dataToken);
  const allEvaluations = evaluateAllBadges(profile);

  const curationOptions: BadgeCurationOptions = {
    sortBy: effectiveConfig.sortBy,
    showLocked: effectiveConfig.showLocked,
    ...(effectiveConfig.excludeBadges.length > 0
      ? { excludeBadges: effectiveConfig.excludeBadges }
      : {}),
    ...(effectiveConfig.maxBadges !== null ? { maxBadges: effectiveConfig.maxBadges } : {}),
  };
  const selectedBadges = filterAndSortBadges(allEvaluations, curationOptions);
  const customTheme =
    Object.keys(effectiveConfig.customTheme).length > 0 ? effectiveConfig.customTheme : undefined;

  const changes: RepoFileChange[] = [];

  if (effectiveConfig.outputMode === 'individual') {
    const individualSvgs = generateIndividualSVGs(
      selectedBadges,
      effectiveConfig.theme,
      effectiveConfig.colorMode,
      customTheme,
      {
        ...DEFAULT_GRID_CONFIG,
        columns: 1,
        showStats: effectiveConfig.showStats,
        showTiers: effectiveConfig.showTiers,
      }
    );
    const entries = Object.entries(individualSvgs);
    if (entries.length === 0) {
      const emptySvg = generateSVG([], effectiveConfig.theme, effectiveConfig.colorMode, customTheme);
      const existingEmpty = await getRepoFile(token, username, username, 'badges/empty.svg', branch);
      if (existingEmpty?.content !== emptySvg) {
        changes.push({ path: 'badges/empty.svg', content: emptySvg });
      }
    } else {
      for (const [filename, svgContent] of entries) {
        const filePath = `badges/${filename}`;
        const existing = await getRepoFile(token, username, username, filePath, branch);
        if (existing?.content !== svgContent) {
          changes.push({ path: filePath, content: svgContent });
        }
      }
    }
  } else {
    const svgContent = generateSVG(
      selectedBadges,
      effectiveConfig.theme,
      effectiveConfig.colorMode,
      customTheme,
      {
        ...DEFAULT_GRID_CONFIG,
        columns: effectiveConfig.columns,
        showStats: effectiveConfig.showStats,
        showTiers: effectiveConfig.showTiers,
      }
    );
    const existingSvg = await getRepoFile(token, username, username, 'badges.svg', branch);
    if (existingSvg?.content !== svgContent) {
      changes.push({ path: 'badges.svg', content: svgContent });
    }
  }

  const relativeOutputPath = effectiveConfig.outputMode === 'individual' ? 'badges' : 'badges.svg';
  const markdownSnippet = buildBadgesMarkdown(
    effectiveConfig.outputMode,
    relativeOutputPath,
    selectedBadges.map((b) => b.id)
  );

  const shouldReposition =
    mode !== 'cron' &&
    Boolean(options.config?.placement) &&
    storedConfig?.placement !== effectiveConfig.placement &&
    hasReadmeBadgeMarkers(currentReadme);

  const readmeBase = shouldReposition ? removeReadmeBadges(currentReadme).content : currentReadme;
  const readmeResult = injectReadmeBadges(readmeBase, markdownSnippet, {
    placement: effectiveConfig.placement,
    config: toCompactSavedConfig(effectiveConfig),
    replaceOnly: mode === 'cron',
  });

  if (readmeResult.content !== currentReadme) {
    changes.push({ path: 'README.md', content: readmeResult.content });
  }

  if (changes.length === 0) {
    return {
      status: 'unchanged',
      repoUrl,
      badgeCount: selectedBadges.length,
      config: effectiveConfig,
    };
  }

  const commitMessage =
    mode === 'install'
      ? 'chore(badges): install Cool Readme Badges'
      : 'chore(badges): update Cool Readme Badges';

  await commitRepoChanges(token, username, username, branch, commitMessage, changes);

  return {
    status: 'updated',
    repoUrl,
    badgeCount: selectedBadges.length,
    config: effectiveConfig,
  };
}

export async function removeUserBadges(options: {
  token: string;
  username: string;
}): Promise<RemoveUserBadgesResult> {
  const { token, username } = options;
  const repoUrl = `https://github.com/${username}/${username}`;

  const repo = await getRepoMetadata(token, username, username);
  if (!repo) {
    return { status: 'skipped_no_repo', repoUrl };
  }

  const branch = repo.defaultBranch;
  const changes: RepoFileChange[] = [];

  const readmeFile = await getRepoFile(token, username, username, 'README.md', branch);
  if (readmeFile) {
    const removal = removeReadmeBadges(readmeFile.content);
    if (removal.removed) {
      changes.push({ path: 'README.md', content: removal.content });
    }
  }

  const gridSvg = await getRepoFile(token, username, username, 'badges.svg', branch);
  if (gridSvg) {
    changes.push({ path: 'badges.svg', content: null });
  }

  const individualFiles = await listRepoDirectoryFiles(token, username, username, 'badges', branch);
  for (const filePath of individualFiles) {
    if (filePath.endsWith('.svg')) {
      changes.push({ path: filePath, content: null });
    }
  }

  if (changes.length === 0) {
    return { status: 'unchanged', repoUrl };
  }

  await commitRepoChanges(
    token,
    username,
    username,
    branch,
    'chore(badges): remove Cool Readme Badges',
    changes
  );

  return { status: 'removed', repoUrl };
}
