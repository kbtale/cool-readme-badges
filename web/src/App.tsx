import { useEffect, useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { Button } from '@ui-sdk/react/button';
import { Toast, ToastRegion, ToastTitle, toast } from '@ui-sdk/react/toast';

import {
  evaluateAllBadges,
  filterAndSortBadges,
  type BadgeTier,
} from '@engine/calculators/index.js';
import { DEMO_PROFILES } from '@engine/fetcher/demoProfiles.js';
import { fetchPublicGithubProfile } from '@engine/fetcher/restFallback.js';
import { readJsonOrNull } from '@engine/fetcher/http.js';
import type { DeveloperProfile } from '@engine/fetcher/types.js';
import {
  DEFAULT_GRID_CONFIG,
  DEFAULT_THEME,
  badgeRegistry,
  generateSVG,
  getOwn,
  themeRegistry,
} from '@engine/renderer/index.js';

import { getContrastRating, getContrastRatio } from './utils/contrast.ts';
import {
  buildGithubCreateProfileRepoUrl,
  buildGithubNewWorkflowUrl,
  generateCliCommand,
  generateWorkflowYaml,
} from './utils/snippets.ts';
import {
  DEFAULT_STUDIO_CONFIG,
  THEME_GALLERY,
  buildCustomTheme,
  buildInstallHref,
  buildMaterialSwatchMap,
  mergeSavedConfig,
  parseAppConnection,
  parseCallbackFeedback,
  type AppBanner,
  type AppConnection,
  type ProfileState,
  type RawGithubAppStatus,
  type StudioConfig,
} from './state/studio.ts';
import { GithubMark, StarOnGithubLink } from './components/Brand.tsx';
import { StudioHero } from './components/StudioHero.tsx';
import { PreviewStage } from './components/PreviewStage.tsx';
import { CustomizeDrawer } from './components/CustomizeDrawer.tsx';
import { InstallDialog } from './components/InstallDialog.tsx';
import { BadgeCatalog } from './components/BadgeCatalog.tsx';
import { StudioFooter } from './components/StudioFooter.tsx';

const TOTAL_BADGE_COUNT = Object.keys(badgeRegistry).length;

async function tryServerPreview(username: string): Promise<DeveloperProfile | null> {
  const res = await fetch(`/api/github/preview?username=${encodeURIComponent(username)}`, {
    credentials: 'same-origin',
  }).catch(() => null);
  if (!res?.ok) return null;
  const data = await readJsonOrNull<{ profile?: DeveloperProfile }>(res);
  return data?.profile ?? null;
}

function resolveHasProfileRepo(app: AppConnection, profileState: ProfileState): boolean | null {
  if (app.status === 'connected') return app.hasProfileRepo;
  return profileState.kind === 'rest' ? profileState.hasProfileRepo : null;
}

function resolvePreviewModeKey(config: StudioConfig): 'light' | 'dark' {
  if (config.colorMode === 'light') return 'light';
  if (config.colorMode === 'auto' && config.canvasBackdrop === 'light') return 'light';
  return 'dark';
}

function resolveActiveUsername(
  installUsername: string,
  usernameInput: string,
  profileState: ProfileState
): string {
  const explicit = installUsername.trim().replace(/^@/, '') || usernameInput.trim().replace(/^@/, '');
  if (explicit) return explicit;
  return profileState.kind !== 'demo' ? profileState.profile.username : '';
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

export function App() {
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
  const [isSyncingApp, setIsSyncingApp] = useState(false);
  const [isRemovingApp, setIsRemovingApp] = useState(false);

  const patchConfig = (patch: Partial<StudioConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  };

  const customTheme = useMemo(() => buildCustomTheme(config), [config]);
  const allEvaluations = useMemo(() => evaluateAllBadges(profileState.profile), [profileState.profile]);
  const unlockedTotal = useMemo(() => allEvaluations.filter((b) => b.unlocked).length, [allEvaluations]);
  const evaluationsById = useMemo(
    () => new Map(allEvaluations.map((evaluation) => [evaluation.id, evaluation])),
    [allEvaluations]
  );

  const selectedBadges = useMemo(
    () =>
      filterAndSortBadges(allEvaluations, {
        sortBy: config.sortBy,
        showLocked: config.showLocked,
        ...(config.excludedBadges.length > 0 ? { excludeBadges: config.excludedBadges } : {}),
        ...(showAllBadges ? {} : { maxBadges: 12 }),
      }),
    [allEvaluations, config.sortBy, config.showLocked, config.excludedBadges, showAllBadges]
  );

  const stageBadges = useMemo(() => {
    if (!previewTierOverride) return selectedBadges;
    return selectedBadges.map((badge) =>
      badge.unlocked ? { ...badge, tier: previewTierOverride } : badge
    );
  }, [selectedBadges, previewTierOverride]);

  const renderedSvg = useMemo(
    () =>
      generateSVG(stageBadges, config.theme, config.colorMode, customTheme, {
        ...DEFAULT_GRID_CONFIG,
        columns: config.columns,
        showStats: config.showStats,
        showTiers: config.showTiers || previewTierOverride !== null,
        scale: 1,
      }),
    [stageBadges, config, customTheme, previewTierOverride]
  );

  const previewModeKey = resolvePreviewModeKey(config);

  const materialSwatches = useMemo(() => buildMaterialSwatchMap(previewModeKey), [previewModeKey]);
  const darkMaterialSwatches = useMemo(() => buildMaterialSwatchMap('dark'), []);

  const themeThumbnails = useMemo(() => {
    const map: Record<string, string> = {};
    for (const item of THEME_GALLERY) {
      map[item.id] = generateSVG([item.sampleBadge], item.id, previewModeKey, undefined, {
        ...DEFAULT_GRID_CONFIG,
        columns: 1,
        scale: 1,
      });
    }
    return map;
  }, [previewModeKey]);

  const effectivePalette = useMemo(() => {
    const base = (getOwn(themeRegistry, config.theme) ?? DEFAULT_THEME).palettes[previewModeKey];
    return {
      bg: customTheme.bgColor ?? base.bg,
      text: customTheme.textColor ?? base.text,
      accent: customTheme.accentColor ?? base.accent,
    };
  }, [config.theme, previewModeKey, customTheme]);

  const contrastRatio = useMemo(
    () => getContrastRatio(effectivePalette.text, effectivePalette.bg),
    [effectivePalette]
  );

  const activeGithubUsername = resolveActiveUsername(installUsername, usernameInput, profileState);

  const exportConfig = useMemo(
    () => ({
      username: activeGithubUsername || 'your-username',
      theme: config.theme,
      colorMode: config.colorMode,
      columns: config.columns,
      sortBy: config.sortBy,
      showLocked: config.showLocked,
      showStats: config.showStats,
      showTiers: config.showTiers,
      outputMode: config.outputMode,
      maxBadges: null,
      excludeBadges: config.excludedBadges,
      customTheme,
      injectReadme: config.injectReadme,
    }),
    [activeGithubUsername, config, customTheme]
  );

  const workflowYaml = useMemo(() => generateWorkflowYaml(exportConfig), [exportConfig]);
  const cliCommand = useMemo(() => generateCliCommand(exportConfig), [exportConfig]);
  const profileRepoBranch = profileState.kind === 'rest' ? profileState.profileRepoBranch : 'main';
  const hasProfileRepo = resolveHasProfileRepo(app, profileState);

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
      const { nextState, toastText } = await loadProfileForStudio(
        targetUser,
        tokenInput.trim(),
        app.status !== 'unconfigured'
      );
      setProfileState(nextState);
      setInstallUsername(nextState.profile.username);
      toast(toastText);
    } catch (error) {
      setFetchError(error instanceof Error ? error.message : 'Unable to fetch GitHub profile.');
    } finally {
      setIsLoading(false);
    }
  };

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
    fetch('/api/github/config', { credentials: 'same-origin' })
      .then((res) => (res.ok ? (res.json() as Promise<RawGithubAppStatus>) : null))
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
      .catch(() => {});

    fetch('https://api.github.com/repos/kbtale/cool-readme-badges')
      .then((res) => (res.ok ? (res.json() as Promise<{ stargazers_count?: number }>) : null))
      .then((repoData) => {
        if (!cancelled && typeof repoData?.stargazers_count === 'number') {
          setRepoStars(repoData.stargazers_count);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const handleCopyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast(`${label} copied`);
    } catch {
      toast('Clipboard unavailable in this browser');
    }
  };

  const handleDownloadSvg = () => {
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
    link.download = `${profileState.profile.username || 'badges'}-${config.theme}.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast('Downloaded SVG');
  };

  const handleAppSync = async () => {
    if (app.status !== 'connected') return;
    setIsSyncingApp(true);
    try {
      const response = await fetch('/api/github/sync', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          theme: config.theme,
          colorMode: config.colorMode,
          placement: config.placement,
          columns: config.columns,
          sortBy: config.sortBy,
          outputMode: config.outputMode,
          showLocked: config.showLocked,
          showStats: config.showStats,
          showTiers: config.showTiers,
          excludeBadges: config.excludedBadges,
          customTheme,
        }),
      });
      const payload = await readJsonOrNull<{
        ok?: boolean;
        status?: string;
        badgeCount?: number;
        repoUrl?: string;
        error?: string;
      }>(response);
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
      const payload = await readJsonOrNull<{ ok?: boolean; uninstallUrl?: string; error?: string }>(
        response
      );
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
    await fetch('/api/github/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {});
    setApp((prev) => (prev.status === 'connected' ? { status: 'disconnected', appSlug: prev.appSlug } : prev));
    setAppBanner(null);
    toast('Signed out');
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-[#f7f6f2] text-[#111110]">
      <ToastRegion>
        {() => (
          <Toast>
            <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            <ToastTitle />
          </Toast>
        )}
      </ToastRegion>

      <header className="sticky top-0 z-30 border-b border-[#e4e2dc] bg-[#f7f6f2]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a href="#" className="flex shrink-0 items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e7c66]">
            <img src="./favicon.svg" alt="" width={32} height={32} className="h-8 w-8 shrink-0 rounded-lg shadow-xs" />
            <span className="whitespace-nowrap text-[15px] font-bold tracking-[-0.025em] text-[#111110]">
              Cool Readme Badges
            </span>
          </a>

          <nav className="flex shrink-0 items-center gap-2 sm:gap-3" aria-label="Primary">
            <a href="#badge-guide" className="pressable hidden h-9 items-center whitespace-nowrap rounded-lg px-2.5 text-xs font-medium text-[#454440] hover:bg-[#eceae3] hover:text-[#111110] sm:inline-flex sm:text-[13px]">
              All 30 badges
            </a>
            <StarOnGithubLink repoStars={repoStars} hideOnMobile />
            <Button
              onClick={() => setInstallDialogOpen(true)}
              className={
                app.status === 'connected'
                  ? 'pressable inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-[#0e7c66] bg-[#e7f5f1] px-3.5 text-xs font-semibold text-[#065f46] hover:bg-[#d6efe7] sm:text-[13px]'
                  : 'cta-primary inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e7c66] sm:px-4 sm:text-[13px]'
              }
            >
              <GithubMark className={app.status === 'connected' ? 'h-4 w-4 text-[#0e7c66]' : 'h-4 w-4'} />
              {app.status === 'connected' ? `@${app.login}` : 'Add to GitHub'}
            </Button>
          </nav>
        </div>
      </header>

      <main id="studio-top" className="mx-auto max-w-7xl px-4 pt-8 pb-20 sm:px-6 lg:px-8 lg:pt-12">
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,4.5fr)_minmax(0,7.5fr)] lg:items-start lg:gap-12">
          <StudioHero
            isConfigured={app.status !== 'unconfigured'}
            usernameInput={usernameInput}
            isLoading={isLoading}
            fetchError={fetchError}
            profileState={profileState}
            previewTierOverride={previewTierOverride}
            materialSwatches={materialSwatches}
            appBanner={appBanner}
            repoStars={repoStars}
            onUsernameChange={(value) => {
              setUsernameInput(value);
              setInstallUsername(value);
            }}
            onSubmitUser={(e) => {
              e.preventDefault();
              void fetchUserByHandle(usernameInput);
            }}
            onSelectSampleUser={(handle) => void fetchUserByHandle(handle)}
            onSelectTierOverride={setPreviewTierOverride}
            onDismissBanner={() => setAppBanner(null)}
          />

          <PreviewStage
            profileState={profileState}
            app={app}
            config={config}
            unlockedTotal={unlockedTotal}
            totalBadges={TOTAL_BADGE_COUNT}
            renderedSvg={renderedSvg}
            themeThumbnails={themeThumbnails}
            previewTierOverride={previewTierOverride}
            showAllBadges={showAllBadges}
            isSyncingApp={isSyncingApp}
            onColorModeChange={(next) =>
              patchConfig({
                colorMode: next,
                ...(next === 'auto' ? {} : { canvasBackdrop: next }),
              })
            }
            onShowAllChange={setShowAllBadges}
            onClearTierOverride={() => setPreviewTierOverride(null)}
            onSelectTheme={(id) => patchConfig({ theme: id })}
            onDownloadSvg={handleDownloadSvg}
            onSyncApp={() => void handleAppSync()}
            onOpenInstall={() => setInstallDialogOpen(true)}
            customizeDrawer={
              <CustomizeDrawer
                config={config}
                effectivePalette={effectivePalette}
                contrastRatio={contrastRatio}
                contrastRating={getContrastRating(contrastRatio)}
                tokenInput={tokenInput}
                onPatchConfig={patchConfig}
                onToggleBadge={(badgeId) =>
                  setConfig((prev) => ({
                    ...prev,
                    excludedBadges: prev.excludedBadges.includes(badgeId)
                      ? prev.excludedBadges.filter((id) => id !== badgeId)
                      : [...prev.excludedBadges, badgeId],
                  }))
                }
                onTokenChange={setTokenInput}
                onReset={() => {
                  setConfig((prev) => ({
                    ...DEFAULT_STUDIO_CONFIG,
                    theme: prev.theme,
                    colorMode: prev.colorMode,
                    canvasBackdrop: prev.canvasBackdrop,
                  }));
                  setPreviewTierOverride(null);
                  toast('Reset to defaults');
                }}
              />
            }
            installDialog={
              <InstallDialog
                open={installDialogOpen}
                onOpenChange={setInstallDialogOpen}
                app={app}
                placement={config.placement}
                onPlacementChange={(placement) => patchConfig({ placement })}
                appInstallHref={buildInstallHref(config, customTheme)}
                installUsername={installUsername}
                activeGithubUsername={activeGithubUsername}
                hasProfileRepo={hasProfileRepo}
                newWorkflowUrl={buildGithubNewWorkflowUrl(activeGithubUsername, workflowYaml, profileRepoBranch)}
                createProfileRepoUrl={buildGithubCreateProfileRepoUrl(activeGithubUsername)}
                workflowYaml={workflowYaml}
                cliCommand={cliCommand}
                repoStars={repoStars}
                isSyncingApp={isSyncingApp}
                isRemovingApp={isRemovingApp}
                onInstallUsernameChange={setInstallUsername}
                onSync={() => void handleAppSync()}
                onRemove={() => void handleAppRemove()}
                onLogout={() => void handleAppLogout()}
                onCopy={(text, label) => void handleCopyText(text, label)}
              />
            }
          />
        </section>

        <BadgeCatalog
          profileState={profileState}
          evaluationsById={evaluationsById}
          theme={config.theme}
          previewModeKey={previewModeKey}
          canvasBackdrop={config.canvasBackdrop}
          customTheme={customTheme}
          showTiers={config.showTiers}
        />
      </main>

      <StudioFooter
        isConnected={app.status === 'connected'}
        darkMaterialSwatches={darkMaterialSwatches}
        onOpenInstall={() => setInstallDialogOpen(true)}
        onSelectTier={setPreviewTierOverride}
      />
    </div>
  );
}
