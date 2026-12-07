import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { toast } from '@ui-sdk/react/toast';
import { filterAndSortBadges, type BadgeEvaluation, type BadgeTier } from '@engine/calculators/index.js';
import { DEMO_PROFILES } from '@engine/fetcher/demoProfiles.js';
import { readJsonOrNull } from '@engine/fetcher/http.js';
import { fetchPublicGithubProfile } from '@engine/fetcher/restFallback.js';
import type { DeveloperProfile } from '@engine/fetcher/types.js';
import { DEFAULT_GRID_CONFIG, generateSVG, type ThemeConfig } from '@engine/renderer/index.js';
import {
  DEFAULT_STUDIO_CONFIG,
  mergeSavedConfig,
  parseAppConnection,
  parseCallbackFeedback,
  type AppBanner,
  type AppConnection,
  type ProfileState,
  type RawGithubAppStatus,
  type StudioConfig,
} from '../state/studio.ts';
import { resolveActiveUsername, useStudioDerived } from './useStudioDerived.ts';

async function tryServerPreview(username: string): Promise<DeveloperProfile | null> {
  const res = await fetch(`/api/github/preview?username=${encodeURIComponent(username)}`, {
    credentials: 'same-origin',
  }).catch(() => null);
  if (!res?.ok) return null;
  const data = await readJsonOrNull<{ profile?: DeveloperProfile }>(res);
  return data?.profile ?? null;
}

function buildSyncSuccessBanner(login: string, status?: string, badgeCount?: number): AppBanner {
  return {
    tone: 'success',
    text:
      status === 'unchanged'
        ? 'Your README badges are already up to date.'
        : `Updated ${badgeCount ?? ''} badges in ${login}/${login}.`,
    linkHref: `https://github.com/${encodeURIComponent(login)}`,
    linkLabel: 'View on GitHub',
  };
}

async function loadProfileForStudio(
  targetUser: string,
  trimmedToken: string,
  appConfigured: boolean
): Promise<{ nextState: ProfileState; toastText: string }> {
  if (!trimmedToken && appConfigured) {
    const serverProfile = await tryServerPreview(targetUser);
    if (serverProfile) {
      return {
        nextState: { kind: 'graphql', profile: serverProfile },
        toastText: `Loaded full badges for @${serverProfile.username}`,
      };
    }
  }

  const result = await fetchPublicGithubProfile(targetUser, trimmedToken || undefined);
  const nextState: ProfileState =
    result.source === 'graphql'
      ? { kind: 'graphql', profile: result.profile }
      : {
          kind: 'rest',
          profile: result.profile,
          limitedNote: result.limitedDataNote ?? null,
          hasProfileRepo: result.hasProfileRepo ?? null,
          profileRepoBranch: result.profileRepoBranch ?? 'main',
        };
  return { nextState, toastText: `Loaded badges for @${result.profile.username}` };
}

function triggerSvgDownload(
  allEvaluations: BadgeEvaluation[],
  config: StudioConfig,
  customTheme: ThemeConfig,
  username: string
): void {
  const fullSvg = generateSVG(
    filterAndSortBadges(allEvaluations, {
      sortBy: config.sortBy,
      showLocked: config.showLocked,
      ...(config.excludedBadges.length > 0 ? { excludeBadges: config.excludedBadges } : {}),
    }),
    config.theme,
    config.colorMode,
    customTheme,
    { ...DEFAULT_GRID_CONFIG, columns: config.columns, showStats: config.showStats, showTiers: config.showTiers }
  );
  const url = URL.createObjectURL(new Blob([fullSvg], { type: 'image/svg+xml;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${username || 'badges'}-${config.theme}.svg`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  toast('Downloaded SVG');
}

function resolveHasProfileRepo(app: AppConnection, profileState: ProfileState): boolean | null {
  if (app.status === 'connected') return app.hasProfileRepo;
  return profileState.kind === 'rest' ? profileState.hasProfileRepo : null;
}

function useStudioBootstrap(setters: {
  setAppBanner: Dispatch<SetStateAction<AppBanner | null>>;
  setApp: Dispatch<SetStateAction<AppConnection>>;
  setConfig: Dispatch<SetStateAction<StudioConfig>>;
  setInstallUsername: Dispatch<SetStateAction<string>>;
  setUsernameInput: Dispatch<SetStateAction<string>>;
  setProfileState: Dispatch<SetStateAction<ProfileState>>;
  setRepoStars: Dispatch<SetStateAction<number | null>>;
}) {
  const {
    setAppBanner,
    setApp,
    setConfig,
    setInstallUsername,
    setUsernameInput,
    setProfileState,
    setRepoStars,
  } = setters;
  useEffect(() => {
    const url = new URL(window.location.href);
    const feedback = parseCallbackFeedback(url.searchParams);
    if (feedback.banner) setAppBanner(feedback.banner);
    if (feedback.toastMessage) toast(feedback.toastMessage);
    if (feedback.hadCallbackParams) {
      for (const key of ['app_status', 'app_error', 'user', 'badges']) url.searchParams.delete(key);
      window.history.replaceState({}, '', url.pathname + url.search);
    }

    let cancelled = false;
    void fetch('/api/github/config', { credentials: 'same-origin' })
      .then((res) => (res.ok ? readJsonOrNull<RawGithubAppStatus>(res) : null))
      .then((data) => {
        if (cancelled || !data) return;
        const connection = parseAppConnection(data);
        setApp(connection);
        if (connection.status !== 'connected') return;

        setInstallUsername(connection.login);
        setUsernameInput((prev) => prev || connection.login);
        if (data.savedConfig) {
          const saved = data.savedConfig;
          setConfig((prev) => mergeSavedConfig(prev, saved));
        }
        void tryServerPreview(connection.login).then((loaded) => {
          if (!cancelled && loaded) setProfileState({ kind: 'graphql', profile: loaded });
        });
      })
      .catch(() => null);

    void fetch('https://api.github.com/repos/kbtale/cool-readme-badges')
      .then((res) => (res.ok ? readJsonOrNull<{ stargazers_count?: number }>(res) : null))
      .then((repoData) => {
        if (!cancelled && typeof repoData?.stargazers_count === 'number') {
          setRepoStars(repoData.stargazers_count);
        }
      })
      .catch(() => null);

    return () => {
      cancelled = true;
    };
  }, [setApp, setAppBanner, setConfig, setInstallUsername, setProfileState, setRepoStars, setUsernameInput]);
}

function useAppMutations(params: {
  app: AppConnection;
  config: StudioConfig;
  customTheme: ThemeConfig;
  setApp: Dispatch<SetStateAction<AppConnection>>;
  setAppBanner: Dispatch<SetStateAction<AppBanner | null>>;
}) {
  const { app, config, customTheme, setApp, setAppBanner } = params;
  const [isSyncingApp, setIsSyncingApp] = useState(false);
  const [isRemovingApp, setIsRemovingApp] = useState(false);

  const handleAppSync = async () => {
    if (app.status !== 'connected') return;
    setIsSyncingApp(true);
    try {
      const response = await fetch('/api/github/sync', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...config, excludeBadges: config.excludedBadges, customTheme }),
      });
      const payload = await readJsonOrNull<{ ok?: boolean; status?: string; badgeCount?: number; error?: string }>(response);
      if (!response.ok || !payload?.ok) {
        toast(payload?.error ?? `Failed to update README (${response.status})`);
        return;
      }
      setApp((prev) => (prev.status === 'connected' ? { ...prev, badgesInstalled: true, hasProfileRepo: true } : prev));
      setAppBanner(buildSyncSuccessBanner(app.login, payload.status, payload.badgeCount));
      toast(payload.status === 'unchanged' ? 'Already up to date' : 'README badges updated');
    } catch {
      toast('Network error while updating README');
    } finally {
      setIsSyncingApp(false);
    }
  };

  const handleAppRemove = async () => {
    if (app.status !== 'connected') return;
    setIsRemovingApp(true);
    try {
      const response = await fetch('/api/github/remove', { method: 'POST', credentials: 'same-origin' });
      const payload = await readJsonOrNull<{ ok?: boolean; uninstallUrl?: string; error?: string }>(response);
      if (!response.ok || !payload?.ok) {
        toast(payload?.error ?? `Failed to remove badges (${response.status})`);
        return;
      }
      setApp((prev) => (prev.status === 'connected' ? { ...prev, badgesInstalled: false } : prev));
      setAppBanner({
        tone: 'warning',
        text: 'Removed badges.svg and markers from your README. You can also uninstall the app in GitHub Settings.',
        linkHref: payload.uninstallUrl ?? app.uninstallUrl,
        linkLabel: 'Open GitHub App Settings',
      });
      toast('Removed badges from README');
    } catch {
      toast('Network error while removing badges');
    } finally {
      setIsRemovingApp(false);
    }
  };

  const handleAppLogout = async () => {
    await fetch('/api/github/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => null);
    setApp((prev) => (prev.status === 'connected' ? { status: 'disconnected', appSlug: prev.appSlug } : prev));
    setAppBanner(null);
    toast('Signed out');
  };

  return { isSyncingApp, isRemovingApp, handleAppSync, handleAppRemove, handleAppLogout };
}

function buildConfigActions(
  setConfig: Dispatch<SetStateAction<StudioConfig>>,
  setPreviewTierOverride: Dispatch<SetStateAction<BadgeTier | null>>
) {
  return {
    patchConfig: (patch: Partial<StudioConfig>) => setConfig((prev) => ({ ...prev, ...patch })),
    toggleBadge: (badgeId: string) =>
      setConfig((prev) => ({
        ...prev,
        excludedBadges: prev.excludedBadges.includes(badgeId)
          ? prev.excludedBadges.filter((id) => id !== badgeId)
          : [...prev.excludedBadges, badgeId],
      })),
    resetCustomizations: () => {
      setConfig((prev) => ({
        ...DEFAULT_STUDIO_CONFIG,
        theme: prev.theme,
        colorMode: prev.colorMode,
        canvasBackdrop: prev.canvasBackdrop,
      }));
      setPreviewTierOverride(null);
      toast('Reset to defaults');
    },
  };
}

export function useStudioApp() {
  const [profileState, setProfileState] = useState<ProfileState>({
    kind: 'demo',
    profile: DEMO_PROFILES.all.profile,
  });
  const [config, setConfig] = useState<StudioConfig>(DEFAULT_STUDIO_CONFIG);
  const [app, setApp] = useState<AppConnection>({ status: 'unconfigured' });
  const [appBanner, setAppBanner] = useState<AppBanner | null>(null);
  const [repoStars, setRepoStars] = useState<number | null>(null);
  const [usernameInput, setUsernameInput] = useState('');
  const [installUsername, setInstallUsername] = useState('');
  const [tokenInput, setTokenInput] = useState('');
  const [installDialogOpen, setInstallDialogOpen] = useState(false);
  const [previewTierOverride, setPreviewTierOverride] = useState<BadgeTier | null>(null);
  const [showAllBadges, setShowAllBadges] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const activeGithubUsername = resolveActiveUsername(installUsername, usernameInput, profileState);
  const derived = useStudioDerived({ profileState, config, previewTierOverride, showAllBadges, activeGithubUsername });
  const mutations = useAppMutations({ app, config, customTheme: derived.customTheme, setApp, setAppBanner });

  useStudioBootstrap({
    setAppBanner,
    setApp,
    setConfig,
    setInstallUsername,
    setUsernameInput,
    setProfileState,
    setRepoStars,
  });

  const fetchUserByHandle = async (rawHandle: string) => {
    const targetUser = rawHandle.trim().replace(/^@/, '');
    if (!targetUser) {
      setFetchError('Type a GitHub username to preview live badges.');
      return;
    }
    setUsernameInput(targetUser);
    setInstallUsername(targetUser);
    setIsLoading(true);
    setFetchError(null);
    try {
      const { nextState, toastText } = await loadProfileForStudio(targetUser, tokenInput.trim(), app.status !== 'unconfigured');
      setProfileState(nextState);
      setInstallUsername(nextState.profile.username);
      toast(toastText);
    } catch (error) {
      setFetchError(error instanceof Error ? error.message : 'Unable to fetch GitHub profile.');
    } finally {
      setIsLoading(false);
    }
  };

  return {
    ...derived,
    ...mutations,
    ...buildConfigActions(setConfig, setPreviewTierOverride),
    profileState,
    config,
    app,
    appBanner,
    repoStars,
    usernameInput,
    installUsername,
    tokenInput,
    installDialogOpen,
    previewTierOverride,
    showAllBadges,
    isLoading,
    fetchError,
    activeGithubUsername,
    profileRepoBranch: profileState.kind === 'rest' ? profileState.profileRepoBranch : 'main',
    hasProfileRepo: resolveHasProfileRepo(app, profileState),
    handleDownloadSvg: () => triggerSvgDownload(derived.allEvaluations, config, derived.customTheme, profileState.profile.username),
    setAppBanner,
    setUsernameInput,
    setInstallUsername,
    setTokenInput,
    setInstallDialogOpen,
    setPreviewTierOverride,
    setShowAllBadges,
    fetchUserByHandle,
  };
}
