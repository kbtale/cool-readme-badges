import { fetchUserData, parseGithubData } from '../fetcher/index.js';
import { fetchPublicGithubProfile } from '../fetcher/restFallback.js';
import type { DeveloperProfile } from '../fetcher/types.js';
import {
  evaluateAllBadges,
  filterAndSortBadges,
  type BadgeCurationOptions,
} from '../calculators/index.js';
import {
  buildBadgesMarkdown,
  hasReadmeBadgeMarkers,
  injectReadmeBadges,
  parseReadmeBadgeConfig,
  removeReadmeBadges,
  type SavedBadgeConfig,
} from '../renderer/index.js';
import { renderBadgeArtifacts } from '../config.js';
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
    return { hasProfileRepo: false, defaultBranch: 'main', badgesInstalled: false, savedConfig: null };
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
      if (rawData.user) return parseGithubData(username, rawData);
    } catch {
      continue;
    }
  }

  return (await fetchPublicGithubProfile(username)).profile;
}

async function diffRepoFiles(
  token: string,
  username: string,
  branch: string,
  desiredFiles: ReadonlyArray<[string, string]>
): Promise<RepoFileChange[]> {
  const changes: RepoFileChange[] = [];
  for (const [filePath, content] of desiredFiles) {
    const existing = await getRepoFile(token, username, username, filePath, branch);
    if (existing?.content !== content) {
      changes.push({ path: filePath, content });
    }
  }
  return changes;
}

function buildNextReadmeContent(params: {
  currentReadme: string;
  storedConfig: SavedBadgeConfig | null;
  requestedPlacement?: SavedBadgeConfig['placement'];
  config: NormalizedBadgeSyncConfig;
  badgeIds: string[];
  mode: SyncMode;
}): string {
  const relativeOutputPath = params.config.outputMode === 'individual' ? 'badges' : 'badges.svg';
  const markdownSnippet = buildBadgesMarkdown(
    params.config.outputMode,
    relativeOutputPath,
    params.badgeIds
  );
  const shouldReposition =
    params.mode !== 'cron' &&
    Boolean(params.requestedPlacement) &&
    params.storedConfig?.placement !== params.config.placement &&
    hasReadmeBadgeMarkers(params.currentReadme);

  const readmeBase = shouldReposition
    ? removeReadmeBadges(params.currentReadme).content
    : params.currentReadme;

  return injectReadmeBadges(readmeBase, markdownSnippet, {
    placement: params.config.placement,
    config: toCompactSavedConfig(params.config),
    replaceOnly: params.mode === 'cron',
  }).content;
}

function selectBadgesForSync(profile: DeveloperProfile, config: NormalizedBadgeSyncConfig) {
  const curation: BadgeCurationOptions = {
    sortBy: config.sortBy,
    showLocked: config.showLocked,
    ...(config.excludeBadges.length > 0 ? { excludeBadges: config.excludeBadges } : {}),
    ...(config.maxBadges !== null ? { maxBadges: config.maxBadges } : {}),
  };
  return filterAndSortBadges(evaluateAllBadges(profile), curation);
}

function artifactsToDesiredFiles(artifacts: ReturnType<typeof renderBadgeArtifacts>): Array<[string, string]> {
  return artifacts.mode === 'individual'
    ? Object.entries(artifacts.files).map(([name, svg]) => [`badges/${name}`, svg])
    : [['badges.svg', artifacts.svg]];
}

async function computeSyncChanges(params: {
  token: string;
  username: string;
  branch: string;
  currentReadme: string;
  storedConfig: SavedBadgeConfig | null;
  requestedPlacement?: SavedBadgeConfig['placement'];
  config: NormalizedBadgeSyncConfig;
  artifacts: ReturnType<typeof renderBadgeArtifacts>;
  mode: SyncMode;
}): Promise<RepoFileChange[]> {
  const changes = await diffRepoFiles(
    params.token,
    params.username,
    params.branch,
    artifactsToDesiredFiles(params.artifacts)
  );
  const nextReadme = buildNextReadmeContent({
    currentReadme: params.currentReadme,
    storedConfig: params.storedConfig,
    ...(params.requestedPlacement ? { requestedPlacement: params.requestedPlacement } : {}),
    config: params.config,
    badgeIds: params.artifacts.badgeIds,
    mode: params.mode,
  });
  if (nextReadme !== params.currentReadme) {
    changes.push({ path: 'README.md', content: nextReadme });
  }
  return changes;
}

function resolveEffectiveSyncConfig(
  mode: SyncMode,
  requested: SavedBadgeConfig | null | undefined,
  stored: SavedBadgeConfig | null
): NormalizedBadgeSyncConfig {
  return normalizeSyncConfig(mode === 'cron' ? stored : (requested ?? stored));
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
    return { status: 'skipped_no_repo', repoUrl, badgeCount: 0, config: normalizeSyncConfig(options.config) };
  }

  const branch = repo.defaultBranch;
  const currentReadme = (await getRepoFile(token, username, username, 'README.md', branch))?.content ?? '';
  if (mode === 'cron' && !hasReadmeBadgeMarkers(currentReadme)) {
    return { status: 'skipped_no_markers', repoUrl, badgeCount: 0, config: normalizeSyncConfig(options.config) };
  }

  const storedConfig = parseReadmeBadgeConfig(currentReadme);
  const config = resolveEffectiveSyncConfig(mode, options.config, storedConfig);
  const selectedBadges = selectBadgesForSync(await loadProfileForSync(username, token, dataToken), config);
  const artifacts = renderBadgeArtifacts(selectedBadges, config);

  const requestedPlacement = options.config?.placement;
  const changes = await computeSyncChanges({
    token,
    username,
    branch,
    currentReadme,
    storedConfig,
    ...(requestedPlacement ? { requestedPlacement } : {}),
    config,
    artifacts,
    mode,
  });

  if (changes.length === 0) {
    return { status: 'unchanged', repoUrl, badgeCount: selectedBadges.length, config };
  }

  const message =
    mode === 'install'
      ? 'chore(badges): install Cool Readme Badges'
      : 'chore(badges): update Cool Readme Badges';
  await commitRepoChanges({ token, owner: username, repo: username, branch, message, changes });

  return { status: 'updated', repoUrl, badgeCount: selectedBadges.length, config };
}

export async function removeUserBadges(options: {
  token: string;
  username: string;
}): Promise<RemoveUserBadgesResult> {
  const { token, username } = options;
  const repoUrl = `https://github.com/${username}/${username}`;
  const repo = await getRepoMetadata(token, username, username);
  if (!repo) return { status: 'skipped_no_repo', repoUrl };

  const branch = repo.defaultBranch;
  const changes: RepoFileChange[] = [];

  const readmeFile = await getRepoFile(token, username, username, 'README.md', branch);
  if (readmeFile) {
    const removal = removeReadmeBadges(readmeFile.content);
    if (removal.removed) changes.push({ path: 'README.md', content: removal.content });
  }

  if (await getRepoFile(token, username, username, 'badges.svg', branch)) {
    changes.push({ path: 'badges.svg', content: null });
  }

  const individualFiles = await listRepoDirectoryFiles(token, username, username, 'badges', branch);
  for (const filePath of individualFiles) {
    if (filePath.endsWith('.svg')) changes.push({ path: filePath, content: null });
  }

  if (changes.length === 0) return { status: 'unchanged', repoUrl };

  await commitRepoChanges({
    token,
    owner: username,
    repo: username,
    branch,
    message: 'chore(badges): remove Cool Readme Badges',
    changes,
  });
  return { status: 'removed', repoUrl };
}
