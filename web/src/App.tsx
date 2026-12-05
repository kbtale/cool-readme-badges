import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  KeyRound,
  LoaderCircle,
  LogOut,
  Moon,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { Button } from '@ui-sdk/react/button';
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@ui-sdk/react/dialog';
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from '@ui-sdk/react/drawer';
import { Field, FieldDescription, FieldLabel } from '@ui-sdk/react/field';
import { Input } from '@ui-sdk/react/input';
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from '@ui-sdk/react/segmented-control';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from '@ui-sdk/react/select';
import { Switch, SwitchThumb } from '@ui-sdk/react/switch';
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs';
import { Toast, ToastRegion, ToastTitle, toast } from '@ui-sdk/react/toast';

import {
  evaluateAllBadges,
  filterAndSortBadges,
  type BadgeCategory,
  type BadgeSortBy,
} from '@engine/calculators/index.js';
import { DEMO_PROFILES } from '@engine/fetcher/demoProfiles.js';
import { fetchPublicGithubProfile } from '@engine/fetcher/restFallback.js';
import type { DeveloperProfile } from '@engine/fetcher/types.js';
import {
  DEFAULT_GRID_CONFIG,
  badgeRegistry,
  generateSVG,
  isValidHexColor,
  themeRegistry,
  type ReadmePlacement,
  type SavedBadgeConfig,
  type ThemeConfig,
} from '@engine/renderer/index.js';

import { getContrastRating, getContrastRatio } from './utils/contrast.ts';
import {
  buildGithubCreateProfileRepoUrl,
  buildGithubNewWorkflowUrl,
  generateCliCommand,
  generateWorkflowYaml,
} from './utils/snippets.ts';

const THEME_GALLERY = [
  { id: 'clay', name: 'Clay', sampleBadge: 'marathoner' },
  { id: 'sticker', name: 'Sticker', sampleBadge: 'starMagnet' },
  { id: 'characters', name: 'Characters', sampleBadge: 'nightOwl' },
  { id: 'retro-pixel', name: 'Retro Pixel', sampleBadge: 'sprinter' },
  { id: 'blueprint', name: 'Blueprint', sampleBadge: 'explorer' },
  { id: 'basic', name: 'Basic', sampleBadge: 'polyglot' },
  { id: 'minimal', name: 'Minimal', sampleBadge: 'codeDiet' },
  { id: 'high-contrast', name: 'High Contrast', sampleBadge: 'mergeMaster' },
] as const;

const SORT_OPTIONS = [
  { value: 'default', label: 'Default order' },
  { value: 'tier', label: 'Top activity first' },
  { value: 'category', label: 'Group by category' },
];

const PLACEMENT_OPTIONS: Array<{ value: ReadmePlacement; label: string }> = [
  { value: 'top', label: 'Top' },
  { value: 'after-heading', label: 'After heading' },
  { value: 'bottom', label: 'Bottom' },
];

type BadgeGuideFilter = 'all' | BadgeCategory;

const BADGE_CATEGORY_LABELS: Record<BadgeCategory, string> = {
  temporal: 'Temporal',
  language: 'Language',
  collaboration: 'Collaboration',
  milestones: 'Milestones',
};

const BADGE_GUIDE_FILTERS: Array<{ value: BadgeGuideFilter; label: string }> = [
  { value: 'all', label: 'All (20)' },
  { value: 'temporal', label: 'Temporal' },
  { value: 'language', label: 'Language' },
  { value: 'collaboration', label: 'Collaboration' },
  { value: 'milestones', label: 'Milestones' },
];

const BADGE_GUIDE_ENTRIES: Array<{
  id: string;
  category: BadgeCategory;
  rule: string;
}> = [
  {
    id: 'nightOwl',
    category: 'temporal',
    rule: '20%+ of commits between 00:00 and 05:00 in your local timezone.',
  },
  {
    id: 'earlyBird',
    category: 'temporal',
    rule: '20%+ of commits between 05:00 and 08:00 in your local timezone.',
  },
  {
    id: 'weekendWarrior',
    category: 'temporal',
    rule: 'Over 50% of commits made on Saturdays and Sundays in your local timezone.',
  },
  {
    id: 'marathoner',
    category: 'temporal',
    rule: 'Longest consecutive daily contribution streak of 30+ days.',
  },
  {
    id: 'sprinter',
    category: 'temporal',
    rule: '50+ contributions recorded in a single day.',
  },
  {
    id: 'polyglot',
    category: 'language',
    rule: '5+ programming languages each representing at least 1% of your codebase.',
  },
  {
    id: 'omniglot',
    category: 'language',
    rule: '10+ programming languages each representing at least 1% of your codebase.',
  },
  {
    id: 'wordsmith',
    category: 'language',
    rule: 'Over 25% of your total written code is Markdown.',
  },
  {
    id: 'codeDiet',
    category: 'language',
    rule: 'Own a non-Markdown repository with over 128 stars and under 50 KB disk usage.',
  },
  {
    id: 'mergeMaster',
    category: 'collaboration',
    rule: '50+ merged pull requests.',
  },
  {
    id: 'hawkEye',
    category: 'collaboration',
    rule: '50+ pull request reviews.',
  },
  {
    id: 'bugHunter',
    category: 'collaboration',
    rule: '50+ closed issues.',
  },
  {
    id: 'necromancer',
    category: 'collaboration',
    rule: 'Resolved an issue that had been open for 365+ days.',
  },
  {
    id: 'teamPlayer',
    category: 'collaboration',
    rule: 'Contributed to a repository with 10+ active members.',
  },
  {
    id: 'explorer',
    category: 'collaboration',
    rule: 'Contributed to 10+ unique external repositories.',
  },
  {
    id: 'starMagnet',
    category: 'milestones',
    rule: 'Over 100 total stars across your owned repositories.',
  },
  {
    id: 'trendSetter',
    category: 'milestones',
    rule: 'Own a repository with 128+ stars growing at 128+ stars per month.',
  },
  {
    id: 'socialButterfly',
    category: 'milestones',
    rule: '50+ followers and 50+ following.',
  },
  {
    id: 'soloArtist',
    category: 'milestones',
    rule: '500+ commits across solo repositories.',
  },
  {
    id: 'archivist',
    category: 'milestones',
    rule: 'Maintain 5+ archived repositories.',
  },
];

interface GithubAppStatus {
  configured: boolean;
  appSlug: string | null;
  connected: boolean;
  login?: string;
  installationId?: number;
  uninstallUrl?: string;
  hasProfileRepo?: boolean;
  badgesInstalled?: boolean;
  savedConfig?: SavedBadgeConfig | null;
}

const ALL_BADGE_IDS = Object.keys(badgeRegistry);

export function App() {
  const [profile, setProfile] = useState<DeveloperProfile>(DEMO_PROFILES.all.profile);
  const [dataSource, setDataSource] = useState<'demo' | 'rest' | 'graphql'>('demo');
  const [limitedNote, setLimitedNote] = useState<string | null>(null);
  const [guideCategory, setGuideCategory] = useState<BadgeGuideFilter>('all');

  const [usernameInput, setUsernameInput] = useState('');
  const [installUsername, setInstallUsername] = useState('');
  const [hasProfileRepo, setHasProfileRepo] = useState<boolean | null>(null);
  const [profileRepoBranch, setProfileRepoBranch] = useState<string>('main');
  const [tokenInput, setTokenInput] = useState('');
  const [inMemoryToken, setInMemoryToken] = useState('');
  const [installDialogOpen, setInstallDialogOpen] = useState(false);

  const [appStatus, setAppStatus] = useState<GithubAppStatus>({
    configured: false,
    appSlug: null,
    connected: false,
  });
  const [isSyncingApp, setIsSyncingApp] = useState(false);
  const [isRemovingApp, setIsRemovingApp] = useState(false);
  const [appBanner, setAppBanner] = useState<{
    tone: 'success' | 'warning' | 'error';
    text: string;
    linkHref?: string;
    linkLabel?: string;
  } | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [theme, setTheme] = useState<string>('clay');
  const [colorMode, setColorMode] = useState<'dark' | 'light' | 'auto'>('dark');
  const [canvasBackdrop, setCanvasBackdrop] = useState<'dark' | 'light'>('dark');
  const [placement, setPlacement] = useState<ReadmePlacement>('bottom');
  const [columns, setColumns] = useState<number>(4);
  const [sortBy, setSortBy] = useState<BadgeSortBy>('tier');
  const [outputMode, setOutputMode] = useState<'grid' | 'individual'>('grid');
  const [showLocked, setShowLocked] = useState<boolean>(false);
  const [injectReadme, setInjectReadme] = useState<boolean>(true);
  const [showAllBadges, setShowAllBadges] = useState<boolean>(false);
  const [excludedBadges, setExcludedBadges] = useState<string[]>([]);

  const [customBg, setCustomBg] = useState<string>('');
  const [customText, setCustomText] = useState<string>('');
  const [customAccent, setCustomAccent] = useState<string>('');

  const customTheme: ThemeConfig = useMemo(() => {
    const next: ThemeConfig = {};
    if (isValidHexColor(customBg)) next.bgColor = customBg.trim();
    if (isValidHexColor(customText)) next.textColor = customText.trim();
    if (isValidHexColor(customAccent)) next.accentColor = customAccent.trim();
    return next;
  }, [customBg, customText, customAccent]);

  const allEvaluations = useMemo(() => evaluateAllBadges(profile), [profile]);
  const unlockedTotal = useMemo(
    () => allEvaluations.filter((b) => b.unlocked).length,
    [allEvaluations]
  );

  const previewMaxBadges = showAllBadges ? undefined : 8;

  const selectedBadges = useMemo(
    () =>
      filterAndSortBadges(allEvaluations, {
        sortBy,
        showLocked,
        ...(excludedBadges.length > 0 ? { excludeBadges: excludedBadges } : {}),
        ...(previewMaxBadges !== undefined ? { maxBadges: previewMaxBadges } : {}),
      }),
    [allEvaluations, sortBy, showLocked, excludedBadges, previewMaxBadges]
  );

  const renderedSvg = useMemo(
    () =>
      generateSVG(selectedBadges, theme, colorMode, customTheme, {
        ...DEFAULT_GRID_CONFIG,
        columns,
      }),
    [selectedBadges, theme, colorMode, customTheme, columns]
  );

  const themeThumbnails = useMemo(() => {
    const previewMode = colorMode === 'light' || (colorMode === 'auto' && canvasBackdrop === 'light') ? 'light' : 'dark';
    const map: Record<string, string> = {};
    for (const item of THEME_GALLERY) {
      map[item.id] = generateSVG([item.sampleBadge], item.id, previewMode, undefined, {
        ...DEFAULT_GRID_CONFIG,
        columns: 1,
      });
    }
    return map;
  }, [colorMode, canvasBackdrop]);

  const badgeGuideThumbnails = useMemo(() => {
    const previewMode = colorMode === 'light' || (colorMode === 'auto' && canvasBackdrop === 'light') ? 'light' : 'dark';
    const map: Record<string, string> = {};
    for (const entry of BADGE_GUIDE_ENTRIES) {
      map[entry.id] = generateSVG([entry.id], theme, previewMode, customTheme, {
        ...DEFAULT_GRID_CONFIG,
        columns: 1,
      });
    }
    return map;
  }, [theme, colorMode, canvasBackdrop, customTheme]);

  const evaluationsById = useMemo(
    () => new Map(allEvaluations.map((evaluation) => [evaluation.id, evaluation])),
    [allEvaluations]
  );

  const visibleGuideEntries = useMemo(
    () =>
      guideCategory === 'all'
        ? BADGE_GUIDE_ENTRIES
        : BADGE_GUIDE_ENTRIES.filter((entry) => entry.category === guideCategory),
    [guideCategory]
  );

  const effectivePalette = useMemo(() => {
    const themeDef = themeRegistry[theme] ?? themeRegistry.clay!;
    const modeKey =
      colorMode === 'light' || (colorMode === 'auto' && canvasBackdrop === 'light')
        ? 'light'
        : 'dark';
    const base = themeDef.palettes[modeKey];
    return {
      bg: customTheme.bgColor ?? base.bg,
      text: customTheme.textColor ?? base.text,
      accent: customTheme.accentColor ?? base.accent,
    };
  }, [theme, colorMode, canvasBackdrop, customTheme]);

  const contrastRatio = useMemo(
    () => getContrastRatio(effectivePalette.text, effectivePalette.bg),
    [effectivePalette]
  );
  const contrastRating = getContrastRating(contrastRatio);

  const activeGithubUsername = useMemo(() => {
    if (installUsername.trim()) return installUsername.trim().replace(/^@/, '');
    if (usernameInput.trim()) return usernameInput.trim().replace(/^@/, '');
    if (dataSource !== 'demo') return profile.username;
    return '';
  }, [installUsername, usernameInput, dataSource, profile.username]);

  const exportConfig = useMemo(
    () => ({
      username: activeGithubUsername || 'your-username',
      theme,
      colorMode,
      columns,
      sortBy,
      showLocked,
      outputMode,
      maxBadges: showAllBadges ? null : null,
      excludeBadges: excludedBadges,
      customTheme,
      injectReadme,
    }),
    [
      activeGithubUsername,
      theme,
      colorMode,
      columns,
      sortBy,
      showLocked,
      outputMode,
      showAllBadges,
      excludedBadges,
      customTheme,
      injectReadme,
    ]
  );

  const workflowYaml = useMemo(() => generateWorkflowYaml(exportConfig), [exportConfig]);
  const cliCommand = useMemo(() => generateCliCommand(exportConfig), [exportConfig]);

  const newWorkflowUrl = useMemo(
    () => buildGithubNewWorkflowUrl(activeGithubUsername, workflowYaml, profileRepoBranch),
    [activeGithubUsername, workflowYaml, profileRepoBranch]
  );
  const createProfileRepoUrl = useMemo(
    () => buildGithubCreateProfileRepoUrl(activeGithubUsername),
    [activeGithubUsername]
  );

  const hasCustomizations =
    columns !== 4 ||
    sortBy !== 'tier' ||
    outputMode !== 'grid' ||
    showLocked ||
    excludedBadges.length > 0 ||
    Object.keys(customTheme).length > 0;

  const handleFetchUser = async (event?: React.FormEvent) => {
    event?.preventDefault();
    const targetUser = usernameInput.trim().replace(/^@/, '');
    if (!targetUser) {
      setFetchError('Type a GitHub username to preview live badges.');
      return;
    }

    setIsLoading(true);
    setFetchError(null);

    try {
      const result = await fetchPublicGithubProfile(targetUser, inMemoryToken || undefined);
      setProfile(result.profile);
      setInstallUsername(result.profile.username);
      setHasProfileRepo(result.hasProfileRepo ?? null);
      setProfileRepoBranch(result.profileRepoBranch ?? 'main');
      setDataSource(result.source);
      setLimitedNote(result.limitedDataNote ?? null);
      toast(`Loaded badges for @${result.profile.username}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to fetch GitHub profile.';
      setFetchError(message);
    } finally {
      setIsLoading(false);
    }
  };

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
        sortBy,
        showLocked,
        ...(excludedBadges.length > 0 ? { excludeBadges: excludedBadges } : {}),
      }),
      theme,
      colorMode,
      customTheme,
      { ...DEFAULT_GRID_CONFIG, columns }
    );
    const blob = new Blob([fullSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${profile.username || 'badges'}-${theme}.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast('Downloaded SVG');
  };

  const toggleBadgeVisibility = (badgeId: string) => {
    setExcludedBadges((prev) =>
      prev.includes(badgeId) ? prev.filter((id) => id !== badgeId) : [...prev, badgeId]
    );
  };

  const handleResetCustomizations = () => {
    setColumns(4);
    setSortBy('tier');
    setOutputMode('grid');
    setPlacement('bottom');
    setShowLocked(false);
    setExcludedBadges([]);
    setCustomBg('');
    setCustomText('');
    setCustomAccent('');
    toast('Reset to defaults');
  };

  useEffect(() => {
    const url = new URL(window.location.href);
    const statusParam = url.searchParams.get('app_status');
    const errorParam = url.searchParams.get('app_error');
    const userParam = url.searchParams.get('user');
    const badgesParam = url.searchParams.get('badges');

    if (statusParam === 'installed' && userParam) {
      setAppBanner({
        tone: 'success',
        text: `Installed ${badgesParam ?? ''} badges in ${userParam}/${userParam}.`,
        linkHref: `https://github.com/${encodeURIComponent(userParam)}`,
        linkLabel: 'View profile on GitHub',
      });
      toast(`Badges installed for @${userParam}`);
    } else if (statusParam === 'needs_profile_repo' && userParam) {
      setAppBanner({
        tone: 'warning',
        text: `Connected as @${userParam}, but ${userParam}/${userParam} does not exist yet.`,
        linkHref: buildGithubCreateProfileRepoUrl(userParam),
        linkLabel: `Create ${userParam}/${userParam}`,
      });
    } else if (statusParam === 'connected' && userParam) {
      toast(`Connected as @${userParam}`);
    } else if (errorParam) {
      setAppBanner({
        tone: 'error',
        text: 'Could not complete GitHub App connection. Try again or use the GitHub Action tab.',
      });
    }

    if (statusParam || errorParam) {
      url.searchParams.delete('app_status');
      url.searchParams.delete('app_error');
      url.searchParams.delete('user');
      url.searchParams.delete('badges');
      window.history.replaceState({}, '', url.pathname + url.search);
    }

    let cancelled = false;
    fetch('/api/github/config', { credentials: 'same-origin' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: GithubAppStatus | null) => {
        if (cancelled || !data || typeof data.configured !== 'boolean') {
          return;
        }
        setAppStatus(data);
        if (data.connected && data.login) {
          setInstallUsername(data.login);
          setUsernameInput((prev) => prev || data.login || '');
          if (typeof data.hasProfileRepo === 'boolean') {
            setHasProfileRepo(data.hasProfileRepo);
          }
          const saved = data.savedConfig;
          if (saved) {
            if (saved.theme && themeRegistry[saved.theme]) setTheme(saved.theme);
            if (saved.colorMode === 'dark' || saved.colorMode === 'light' || saved.colorMode === 'auto') {
              setColorMode(saved.colorMode);
              if (saved.colorMode !== 'auto') setCanvasBackdrop(saved.colorMode);
            }
            if (
              saved.placement === 'top' ||
              saved.placement === 'after-heading' ||
              saved.placement === 'bottom'
            ) {
              setPlacement(saved.placement);
            }
            if (typeof saved.columns === 'number') setColumns(saved.columns);
            if (saved.sortBy === 'default' || saved.sortBy === 'tier' || saved.sortBy === 'category') {
              setSortBy(saved.sortBy);
            }
            if (typeof saved.showLocked === 'boolean') setShowLocked(saved.showLocked);
            if (saved.outputMode === 'grid' || saved.outputMode === 'individual') {
              setOutputMode(saved.outputMode);
            }
            if (Array.isArray(saved.excludeBadges)) setExcludedBadges(saved.excludeBadges);
            if (saved.customTheme?.bgColor) setCustomBg(saved.customTheme.bgColor);
            if (saved.customTheme?.textColor) setCustomText(saved.customTheme.textColor);
            if (saved.customTheme?.accentColor) setCustomAccent(saved.customTheme.accentColor);
          }
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const appInstallHref = useMemo(() => {
    const params = new URLSearchParams({
      theme,
      colorMode,
      placement,
      columns: String(columns),
      sortBy,
      outputMode,
      showLocked: String(showLocked),
    });
    if (excludedBadges.length > 0) params.set('exclude', excludedBadges.join(','));
    if (customTheme.bgColor) params.set('bgColor', customTheme.bgColor);
    if (customTheme.textColor) params.set('textColor', customTheme.textColor);
    if (customTheme.accentColor) params.set('accentColor', customTheme.accentColor);
    return `/api/github/install?${params.toString()}`;
  }, [theme, colorMode, placement, columns, sortBy, outputMode, showLocked, excludedBadges, customTheme]);

  const handleAppSync = async () => {
    setIsSyncingApp(true);
    try {
      const response = await fetch('/api/github/sync', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          theme,
          colorMode,
          placement,
          columns,
          sortBy,
          outputMode,
          showLocked,
          excludeBadges: excludedBadges,
          customTheme,
        }),
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        status?: string;
        badgeCount?: number;
        repoUrl?: string;
        error?: string;
      };
      if (!response.ok || !payload.ok) {
        toast(payload.error ?? 'Failed to update README');
        return;
      }
      setAppStatus((prev) => ({ ...prev, badgesInstalled: true, hasProfileRepo: true }));
      setAppBanner({
        tone: 'success',
        text:
          payload.status === 'unchanged'
            ? 'Your README badges are already up to date.'
            : `Updated ${payload.badgeCount ?? ''} badges in ${appStatus.login}/${appStatus.login}.`,
        linkHref: appStatus.login ? `https://github.com/${encodeURIComponent(appStatus.login)}` : payload.repoUrl,
        linkLabel: 'View on GitHub',
      });
      toast(payload.status === 'unchanged' ? 'Already up to date' : 'README badges updated');
    } catch {
      toast('Network error while updating README');
    } finally {
      setIsSyncingApp(false);
    }
  };

  const handleAppRemove = async () => {
    setIsRemovingApp(true);
    try {
      const response = await fetch('/api/github/remove', {
        method: 'POST',
        credentials: 'same-origin',
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        uninstallUrl?: string;
        error?: string;
      };
      if (!response.ok || !payload.ok) {
        toast(payload.error ?? 'Failed to remove badges');
        return;
      }
      setAppStatus((prev) => ({ ...prev, badgesInstalled: false }));
      setAppBanner({
        tone: 'warning',
        text: 'Removed badges.svg and markers from your README. You can also uninstall the app in GitHub Settings.',
        linkHref: payload.uninstallUrl ?? appStatus.uninstallUrl,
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
    setAppStatus((prev) => ({
      configured: prev.configured,
      appSlug: prev.appSlug,
      connected: false,
    }));
    setAppBanner(null);
    toast('Signed out');
  };

  return (
    <div className="min-h-screen bg-[#f7f6f2] text-[#111110]">
      <ToastRegion>
        {() => (
          <Toast>
            <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            <ToastTitle />
          </Toast>
        )}
      </ToastRegion>

      <header className="sticky top-0 z-30 border-b border-[#e4e2dc]/80 bg-[#f7f6f2]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <img
              src="./favicon.svg"
              alt=""
              width={28}
              height={28}
              className="h-7 w-7 rounded-lg"
            />
            <span className="text-sm font-semibold tracking-[-0.02em] text-[#111110]">
              Cool Readme Badges
            </span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="#badge-guide"
              className="pressable inline-flex h-8 items-center rounded-lg px-2.5 text-xs font-medium text-[#5c5b57] hover:bg-[#eceae3] hover:text-[#111110]"
            >
              Badges
            </a>

            <a
              href="https://github.com/kbtale/cool-readme-badges"
              target="_blank"
              rel="noreferrer"
              className="pressable inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#5c5b57] hover:bg-[#eceae3] hover:text-[#111110]"
            >
              GitHub
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>

            {appStatus.connected && appStatus.login ? (
              <Button
                onClick={() => setInstallDialogOpen(true)}
                className="pressable inline-flex h-8 items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" aria-hidden="true" />
                @{appStatus.login}
              </Button>
            ) : (
              <Button
                onClick={() => setInstallDialogOpen(true)}
                className="pressable inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#111110] px-3.5 text-xs font-medium text-white hover:bg-[#2a2a28] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e7c66]"
              >
                Add to GitHub
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12">
        <section className="mx-auto max-w-2xl text-center">
          <h1 className="text-3xl font-bold tracking-[-0.035em] text-[#111110] sm:text-5xl sm:leading-[1.06]">
            GitHub badges for your README, installed automatically.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#5c5b57] sm:text-base">
            {appStatus.configured
              ? 'Pick a style and connect the GitHub App in 2 clicks. Zero YAML files: it generates your SVG badges, adds them to your README, and updates them daily.'
              : 'Pick a style and add your badges automatically. Generates self-contained SVG badges for your GitHub profile README and refreshes them daily.'}
          </p>

          <form
            onSubmit={handleFetchUser}
            className="mx-auto mt-6 flex max-w-md items-center gap-2 rounded-2xl border border-[#dcdad2] bg-white p-1.5 shadow-[0_6px_24px_rgba(17,17,16,0.06)] focus-within:border-[#111110]"
          >
            <span className="pl-3 text-sm font-medium text-[#8a8880]" aria-hidden="true">
              @
            </span>
            <Input
              aria-label="GitHub username"
              value={usernameInput}
              onChange={(e) => {
                setUsernameInput(e.target.value);
                setInstallUsername(e.target.value);
                setHasProfileRepo(null);
              }}
              placeholder="your-github-username"
              className="h-9 min-w-0 flex-1 bg-transparent text-sm text-[#111110] placeholder:text-[#9c9a92] focus:outline-none"
            />
            <Button
              type="submit"
              disabled={isLoading}
              className="pressable inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-[#111110] px-4 text-xs font-semibold text-white hover:bg-[#2a2a28] disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  Loading
                </>
              ) : (
                'Preview'
              )}
            </Button>
          </form>

          {appBanner && (
            <div
              role="status"
              className={`mx-auto mt-4 flex max-w-xl flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-2.5 text-left text-xs font-medium ${
                appBanner.tone === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                  : appBanner.tone === 'warning'
                    ? 'border-amber-200 bg-amber-50 text-amber-950'
                    : 'border-red-200 bg-red-50 text-red-900'
              }`}
            >
              <span>{appBanner.text}</span>
              <div className="flex items-center gap-2">
                {appBanner.linkHref && appBanner.linkLabel && (
                  <a
                    href={appBanner.linkHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold underline underline-offset-2"
                  >
                    {appBanner.linkLabel}
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setAppBanner(null)}
                  aria-label="Dismiss status message"
                  className="rounded p-0.5 opacity-70 hover:opacity-100"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {fetchError && (
            <p
              role="alert"
              className="mx-auto mt-3 max-w-md rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-800"
            >
              {fetchError}
            </p>
          )}
        </section>

        <section className="mt-8 overflow-hidden rounded-3xl border border-[#e2e0d8] bg-white shadow-[0_12px_40px_rgba(17,17,16,0.06)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eceae3] px-4 py-3 sm:px-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-[#e4e2dc]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#e4e2dc]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#e4e2dc]" />
              </div>
              <span className="font-mono text-xs font-medium text-[#111110]">
                {profile.username}/README.md
              </span>
              <span className="rounded-full bg-[#f2f1ec] px-2.5 py-0.5 text-[11px] font-medium text-[#5c5b57] tabular-nums">
                {unlockedTotal} of 20 earned
              </span>
              {dataSource === 'rest' && (
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
                  Public REST preview
                </span>
              )}
              {dataSource === 'graphql' && (
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                  Full GraphQL
                </span>
              )}
            </div>

            <SegmentedControl
              aria-label="Color mode"
              value={colorMode}
              onValueChange={(next) => {
                if (next === 'dark' || next === 'light' || next === 'auto') {
                  setColorMode(next);
                  if (next === 'dark' || next === 'light') {
                    setCanvasBackdrop(next);
                  }
                }
              }}
              className="rounded-xl bg-[#f2f1ec] p-1"
            >
              <SegmentedControlIndicator />
              <SegmentedControlItem
                value="dark"
                className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#5c5b57] data-checked:text-[#111110]"
              >
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                Dark
              </SegmentedControlItem>
              <SegmentedControlItem
                value="light"
                className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#5c5b57] data-checked:text-[#111110]"
              >
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                Light
              </SegmentedControlItem>
              <SegmentedControlItem
                value="auto"
                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-[#5c5b57] data-checked:text-[#111110]"
              >
                Auto
              </SegmentedControlItem>
            </SegmentedControl>
          </div>

          {limitedNote && (
            <div className="border-b border-amber-200/80 bg-amber-50/70 px-5 py-2 text-center text-xs text-amber-900">
              {limitedNote}
            </div>
          )}

          <div
            className={`flex min-h-[300px] items-center justify-center px-4 py-8 transition-colors duration-200 sm:min-h-[340px] sm:px-10 sm:py-12 ${
              canvasBackdrop === 'dark' ? 'studio-dot-dark' : 'studio-dot-light'
            }`}
          >
            <div
              className="studio-svg-stage w-full min-w-0 [&>svg]:mx-auto [&>svg]:h-auto [&>svg]:max-w-full"
              dangerouslySetInnerHTML={{ __html: renderedSvg }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eceae3] bg-[#faf9f6] px-4 py-3.5 sm:px-6">
            <div className="flex flex-wrap items-center gap-2">
              {unlockedTotal > 8 && (
                <button
                  type="button"
                  onClick={() => setShowAllBadges((prev) => !prev)}
                  className="pressable inline-flex h-9 items-center rounded-xl border border-[#dcdad2] bg-white px-3 text-xs font-medium text-[#111110] hover:bg-[#f2f1ec]"
                >
                  {showAllBadges ? 'Show top 8' : `Show all ${unlockedTotal}`}
                </button>
              )}

              <Drawer side="right">
                <DrawerTrigger className="pressable inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#dcdad2] bg-white px-3.5 text-xs font-medium text-[#111110] hover:bg-[#f2f1ec]">
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  Customize
                  {hasCustomizations && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0e7c66]" aria-hidden="true" />
                  )}
                </DrawerTrigger>
                <DrawerBackdrop />
                <DrawerContent>
                  <div className="flex items-start justify-between border-b border-[#eceae3] px-6 py-5">
                    <div>
                      <DrawerTitle className="text-base font-semibold tracking-[-0.02em] text-[#111110]">
                        Customize badges
                      </DrawerTitle>
                      <DrawerDescription className="mt-0.5 text-xs text-[#5c5b57]">
                        Fine-tune layout, custom hex colors, curation, and GraphQL token.
                      </DrawerDescription>
                    </div>
                    <DrawerClose
                      aria-label="Close customize panel"
                      className="pressable rounded-lg p-1.5 text-[#5c5b57] hover:bg-[#f2f1ec] hover:text-[#111110]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </DrawerClose>
                  </div>

                  <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-6 py-5">
                    <div className="space-y-2">
                      <span className="block text-xs font-semibold text-[#111110]">Columns</span>
                      <SegmentedControl
                        aria-label="Grid columns"
                        value={String(columns)}
                        onValueChange={(next) => {
                          if (next) setColumns(Number(next));
                        }}
                        className="w-full justify-between rounded-xl bg-[#f2f1ec] p-1"
                      >
                        <SegmentedControlIndicator />
                        {['2', '3', '4', '5', '6'].map((col) => (
                          <SegmentedControlItem
                            key={col}
                            value={col}
                            className="flex h-8 flex-1 cursor-pointer items-center justify-center rounded-lg text-xs font-medium text-[#5c5b57] tabular-nums data-checked:text-[#111110]"
                          >
                            {col}
                          </SegmentedControlItem>
                        ))}
                      </SegmentedControl>
                    </div>

                    <div className="space-y-2">
                      <span className="block text-xs font-semibold text-[#111110]">
                        README position
                      </span>
                      <SegmentedControl
                        aria-label="README position"
                        value={placement}
                        onValueChange={(next) => {
                          if (next === 'top' || next === 'after-heading' || next === 'bottom') {
                            setPlacement(next);
                          }
                        }}
                        className="w-full rounded-xl bg-[#f2f1ec] p-1"
                      >
                        <SegmentedControlIndicator />
                        {PLACEMENT_OPTIONS.map((option) => (
                          <SegmentedControlItem
                            key={option.value}
                            value={option.value}
                            className="flex h-8 flex-1 cursor-pointer items-center justify-center rounded-lg text-xs font-medium text-[#5c5b57] data-checked:text-[#111110]"
                          >
                            {option.label}
                          </SegmentedControlItem>
                        ))}
                      </SegmentedControl>
                    </div>

                    <div className="space-y-2">
                      <span className="block text-xs font-semibold text-[#111110]">
                        Output format
                      </span>
                      <SegmentedControl
                        aria-label="Output format"
                        value={outputMode}
                        onValueChange={(next) => {
                          if (next === 'grid' || next === 'individual') {
                            setOutputMode(next);
                          }
                        }}
                        className="w-full rounded-xl bg-[#f2f1ec] p-1"
                      >
                        <SegmentedControlIndicator />
                        <SegmentedControlItem
                          value="grid"
                          className="flex h-8 flex-1 cursor-pointer items-center justify-center rounded-lg text-xs font-medium text-[#5c5b57] data-checked:text-[#111110]"
                        >
                          Single Grid SVG
                        </SegmentedControlItem>
                        <SegmentedControlItem
                          value="individual"
                          className="flex h-8 flex-1 cursor-pointer items-center justify-center rounded-lg text-xs font-medium text-[#5c5b57] data-checked:text-[#111110]"
                        >
                          Individual Files
                        </SegmentedControlItem>
                      </SegmentedControl>
                    </div>

                    <Field className="space-y-2">
                      <FieldLabel className="block text-xs font-semibold text-[#111110]">
                        Sort order
                      </FieldLabel>
                      <Select
                        items={SORT_OPTIONS}
                        value={sortBy}
                        onValueChange={(next) => {
                          if (next === 'default' || next === 'tier' || next === 'category') {
                            setSortBy(next);
                          }
                        }}
                      >
                        <SelectTrigger className="flex h-10 w-full items-center justify-between rounded-xl border border-[#dcdad2] bg-white px-3 text-xs font-medium text-[#111110] hover:border-[#b8b5ab]">
                          <SelectValue />
                          <ChevronDown className="h-4 w-4 text-[#5c5b57]" aria-hidden="true" />
                        </SelectTrigger>
                        <SelectContent>
                          {SORT_OPTIONS.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                              <span>{item.label}</span>
                              <SelectItemIndicator>
                                <Check className="h-3.5 w-3.5 text-[#0e7c66]" aria-hidden="true" />
                              </SelectItemIndicator>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>

                    <div className="space-y-3.5 border-t border-[#eceae3] pt-5">
                      <label className="flex cursor-pointer items-center justify-between gap-4">
                        <div>
                          <div className="text-xs font-semibold text-[#111110]">
                            Show locked badges
                          </div>
                          <div className="text-[11px] text-[#5c5b57]">
                            Display unearned badges with subtle progress bars
                          </div>
                        </div>
                        <Switch checked={showLocked} onCheckedChange={setShowLocked}>
                          <SwitchThumb />
                        </Switch>
                      </label>

                      <label className="flex cursor-pointer items-center justify-between gap-4">
                        <div>
                          <div className="text-xs font-semibold text-[#111110]">
                            Auto-inject README markers
                          </div>
                          <div className="text-[11px] text-[#5c5b57]">
                            Update between COOL-BADGES comments automatically
                          </div>
                        </div>
                        <Switch checked={injectReadme} onCheckedChange={setInjectReadme}>
                          <SwitchThumb />
                        </Switch>
                      </label>
                    </div>

                    <div className="space-y-3 border-t border-[#eceae3] pt-5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#111110]">Custom colors</span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                            contrastRating === 'Low'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-emerald-50 text-emerald-800'
                          }`}
                        >
                          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                          {contrastRatio
                            ? `${contrastRatio.toFixed(1)}:1 ${contrastRating}`
                            : 'Contrast'}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        {[
                          {
                            label: 'Background',
                            value: customBg,
                            fallback: effectivePalette.bg,
                            setter: setCustomBg,
                          },
                          {
                            label: 'Text',
                            value: customText,
                            fallback: effectivePalette.text,
                            setter: setCustomText,
                          },
                          {
                            label: 'Accent',
                            value: customAccent,
                            fallback: effectivePalette.accent,
                            setter: setCustomAccent,
                          },
                        ].map((field) => (
                          <label key={field.label} className="block text-[11px] text-[#5c5b57]">
                            {field.label}
                            <div className="mt-1 flex items-center gap-1.5 rounded-lg border border-[#dcdad2] bg-white px-2 py-1.5">
                              <input
                                type="color"
                                aria-label={`${field.label} color`}
                                value={isValidHexColor(field.value) ? field.value : field.fallback}
                                onChange={(e) => field.setter(e.target.value)}
                                className="h-4 w-4 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                              />
                              <input
                                type="text"
                                value={field.value}
                                onChange={(e) => field.setter(e.target.value)}
                                placeholder={field.fallback}
                                className="min-w-0 flex-1 font-mono text-[11px] text-[#111110] focus:outline-none"
                              />
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2.5 border-t border-[#eceae3] pt-5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#111110]">
                          Visible badges ({20 - excludedBadges.length}/20)
                        </span>
                        {excludedBadges.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setExcludedBadges([])}
                            className="text-[11px] font-medium text-[#0e7c66] hover:underline"
                          >
                            Show all
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {ALL_BADGE_IDS.map((id) => {
                          const meta = badgeRegistry[id]!;
                          const excluded = excludedBadges.includes(id);
                          return (
                            <button
                              key={id}
                              type="button"
                              onClick={() => toggleBadgeVisibility(id)}
                              aria-pressed={!excluded}
                              className={`pressable rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
                                excluded
                                  ? 'border-[#eceae3] bg-[#faf9f6] text-[#9c9a92] line-through'
                                  : 'border-[#dcdad2] bg-white text-[#111110] hover:border-[#b8b5ab]'
                              }`}
                            >
                              {meta.title}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2 border-t border-[#eceae3] pt-5">
                      <Field>
                        <FieldLabel className="flex items-center gap-1.5 text-xs font-semibold text-[#111110]">
                          <KeyRound className="h-3.5 w-3.5 text-[#5c5b57]" aria-hidden="true" />
                          Optional GraphQL token
                        </FieldLabel>
                        <FieldDescription className="mt-0.5 text-[11px] leading-relaxed text-[#5c5b57]">
                          Kept in memory only, never saved to localStorage. Unlocks full 365-day
                          streaks and PR reviews in live previews.
                        </FieldDescription>
                        <div className="mt-2 flex items-center gap-2">
                          <Input
                            type="password"
                            value={tokenInput}
                            onChange={(e) => setTokenInput(e.target.value)}
                            placeholder="ghp_..."
                            className="h-9 min-w-0 flex-1 rounded-xl border border-[#dcdad2] bg-white px-3 text-xs text-[#111110] focus:border-[#111110] focus:outline-none"
                          />
                          <Button
                            onClick={() => {
                              setInMemoryToken(tokenInput.trim());
                              toast(tokenInput.trim() ? 'Token active for session' : 'Token cleared');
                            }}
                            className="pressable h-9 shrink-0 rounded-xl bg-[#111110] px-3 text-xs font-medium text-white hover:bg-[#2a2a28]"
                          >
                            Apply
                          </Button>
                        </div>
                      </Field>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#eceae3] bg-[#faf9f6] px-6 py-4">
                    <button
                      type="button"
                      onClick={handleResetCustomizations}
                      className="pressable inline-flex items-center gap-1.5 text-xs font-medium text-[#5c5b57] hover:text-[#111110]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Reset all
                    </button>
                    <DrawerClose className="pressable inline-flex h-9 items-center rounded-xl bg-[#111110] px-4 text-xs font-semibold text-white hover:bg-[#2a2a28]">
                      Done
                    </DrawerClose>
                  </div>
                </DrawerContent>
              </Drawer>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                onClick={handleDownloadSvg}
                className="pressable inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#dcdad2] bg-white px-3.5 text-xs font-medium text-[#111110] hover:bg-[#f2f1ec]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download SVG
              </Button>

              {appStatus.connected && (
                <Button
                  onClick={handleAppSync}
                  disabled={isSyncingApp}
                  className="pressable inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#0e7c66] px-4 text-xs font-semibold text-white shadow-xs hover:bg-[#0b6654] disabled:opacity-60"
                >
                  {isSyncingApp ? (
                    <>
                      <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      Updating
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      Update my README
                    </>
                  )}
                </Button>
              )}

              <Dialog open={installDialogOpen} onOpenChange={setInstallDialogOpen}>
                <DialogTrigger
                  className={`pressable inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e7c66] ${
                    appStatus.connected
                      ? 'border border-[#dcdad2] bg-white text-[#111110] hover:bg-[#f2f1ec]'
                      : 'bg-[#0e7c66] text-white shadow-xs hover:bg-[#0b6654]'
                  }`}
                >
                  {appStatus.connected ? 'Manage App' : 'Add to my GitHub Repo'}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </DialogTrigger>
                <DialogBackdrop />
                <DialogContent>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <DialogTitle className="text-lg font-bold tracking-[-0.025em] text-[#111110]">
                        {appStatus.connected
                          ? `Manage @${appStatus.login}/${appStatus.login}`
                          : appStatus.configured
                            ? 'Install automatically with GitHub App'
                            : 'Install automatically in 1 commit'}
                      </DialogTitle>
                      <DialogDescription className="mt-1 text-xs leading-relaxed text-[#5c5b57]">
                        {appStatus.connected
                          ? 'Update theme or position anytime, or cleanly remove badges from your README.'
                          : appStatus.configured
                            ? 'Install once on your profile repo. Zero workflow YAML files, auto-refreshed daily.'
                            : 'Commit one pre-filled workflow file. Everything else runs automatically in your profile repo.'}
                      </DialogDescription>
                    </div>
                    <DialogClose
                      aria-label="Close install dialog"
                      className="pressable rounded-lg p-1.5 text-[#5c5b57] hover:bg-[#f2f1ec] hover:text-[#111110]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </DialogClose>
                  </div>

                  <Tabs
                    key={appStatus.configured ? 'app-enabled' : 'action-only'}
                    defaultValue={appStatus.configured ? 'app' : 'github'}
                    className="mt-5"
                  >
                    <TabsList
                      aria-label="Install method"
                      className="rounded-xl bg-[#f2f1ec] p-1"
                    >
                      <TabsIndicator />
                      {appStatus.configured && (
                        <TabsTab
                          value="app"
                          className="h-8 cursor-pointer rounded-lg px-3 text-xs font-medium text-[#5c5b57] data-selected:text-[#111110]"
                        >
                          GitHub App
                        </TabsTab>
                      )}
                      <TabsTab
                        value="github"
                        className="h-8 cursor-pointer rounded-lg px-3 text-xs font-medium text-[#5c5b57] data-selected:text-[#111110]"
                      >
                        GitHub Action
                      </TabsTab>
                      <TabsTab
                        value="yaml"
                        className="h-8 cursor-pointer rounded-lg px-3 text-xs font-medium text-[#5c5b57] data-selected:text-[#111110]"
                      >
                        Raw YAML
                      </TabsTab>
                      <TabsTab
                        value="cli"
                        className="h-8 cursor-pointer rounded-lg px-3 text-xs font-medium text-[#5c5b57] data-selected:text-[#111110]"
                      >
                        Local CLI
                      </TabsTab>
                    </TabsList>

                    {appStatus.configured && (
                      <TabsPanel value="app" className="mt-5 space-y-4">
                        <div className="space-y-2">
                          <span className="block text-xs font-semibold text-[#111110]">
                            Position in README.md
                          </span>
                          <SegmentedControl
                            aria-label="README badge position"
                            value={placement}
                            onValueChange={(next) => {
                              if (
                                next === 'top' ||
                                next === 'after-heading' ||
                                next === 'bottom'
                              ) {
                                setPlacement(next);
                              }
                            }}
                            className="w-full rounded-xl bg-[#f2f1ec] p-1"
                          >
                            <SegmentedControlIndicator />
                            {PLACEMENT_OPTIONS.map((option) => (
                              <SegmentedControlItem
                                key={option.value}
                                value={option.value}
                                className="flex h-8 flex-1 cursor-pointer items-center justify-center rounded-lg text-xs font-medium text-[#5c5b57] data-checked:text-[#111110]"
                              >
                                {option.label}
                              </SegmentedControlItem>
                            ))}
                          </SegmentedControl>
                          <p className="text-[11px] text-[#6e6c65]">
                            You can also move the invisible COOL-BADGES comment lines anywhere in
                            your README later.
                          </p>
                        </div>

                        {appStatus.connected && appStatus.login ? (
                          <div className="space-y-3 rounded-2xl border border-[#e4e2dc] bg-[#faf9f6] p-4">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-mono font-semibold text-[#111110]">
                                {appStatus.login}/{appStatus.login}
                              </span>
                              <a
                                href={`https://github.com/${encodeURIComponent(appStatus.login)}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 font-medium text-[#0e7c66] hover:underline"
                              >
                                View profile
                                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                              </a>
                            </div>

                            <Button
                              onClick={handleAppSync}
                              disabled={isSyncingApp}
                              className="pressable flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0e7c66] px-4 text-sm font-semibold text-white shadow-xs hover:bg-[#0b6654] disabled:opacity-60"
                            >
                              {isSyncingApp ? (
                                <>
                                  <LoaderCircle
                                    className="h-4 w-4 animate-spin"
                                    aria-hidden="true"
                                  />
                                  Updating README...
                                </>
                              ) : (
                                <>
                                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                                  Save & update README now
                                </>
                              )}
                            </Button>

                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e4e2dc] pt-3">
                              <Button
                                onClick={handleAppRemove}
                                disabled={isRemovingApp}
                                className="pressable inline-flex h-8 items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                {isRemovingApp ? 'Removing...' : 'Remove from README'}
                              </Button>

                              <div className="flex items-center gap-2">
                                {appStatus.uninstallUrl && (
                                  <a
                                    href={appStatus.uninstallUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium text-[#5c5b57] hover:bg-[#eceae3] hover:text-[#111110]"
                                  >
                                    Uninstall app
                                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={handleAppLogout}
                                  className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium text-[#5c5b57] hover:bg-[#eceae3] hover:text-[#111110]"
                                >
                                  <LogOut className="h-3 w-3" aria-hidden="true" />
                                  Sign out
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-3 rounded-2xl border border-[#e4e2dc] bg-[#faf9f6] p-4">
                            <a
                              href={appInstallHref}
                              className="pressable flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0e7c66] px-4 text-sm font-semibold text-white shadow-xs hover:bg-[#0b6654] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e7c66]"
                            >
                              Install GitHub App (2 clicks)
                              <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </a>

                            <ul className="space-y-2 border-t border-[#e4e2dc] pt-3 text-xs text-[#454440]">
                              <li className="flex items-start gap-2">
                                <Check
                                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0e7c66]"
                                  aria-hidden="true"
                                />
                                <span>
                                  Zero workflow YAML files added to your repository
                                </span>
                              </li>
                              <li className="flex items-start gap-2">
                                <Check
                                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0e7c66]"
                                  aria-hidden="true"
                                />
                                <span>
                                  Generates <code className="font-mono text-[11px]">badges.svg</code>{' '}
                                  and inserts it into{' '}
                                  <code className="font-mono text-[11px]">README.md</code>{' '}
                                  automatically
                                </span>
                              </li>
                              <li className="flex items-start gap-2">
                                <Check
                                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0e7c66]"
                                  aria-hidden="true"
                                />
                                <span>
                                  Refreshes daily; remove or uninstall anytime in 1 click
                                </span>
                              </li>
                            </ul>

                            <div className="flex items-center justify-between border-t border-[#e4e2dc] pt-3 text-[11px] text-[#6e6c65]">
                              <span>Already installed?</span>
                              <a
                                href="/api/github/login"
                                className="font-semibold text-[#111110] hover:underline"
                              >
                                Sign in to restyle or remove
                              </a>
                            </div>
                          </div>
                        )}
                      </TabsPanel>
                    )}

                    <TabsPanel value="github" className="mt-5 space-y-4">
                      <Field>
                        <FieldLabel className="block text-xs font-semibold text-[#111110]">
                          Your GitHub username
                        </FieldLabel>
                        <div className="mt-1.5 flex items-center rounded-xl border border-[#dcdad2] bg-[#faf9f6] px-3 focus-within:border-[#111110] focus-within:bg-white">
                          <span className="text-xs font-medium text-[#8a8880]">github.com/</span>
                          <Input
                            value={installUsername}
                            onChange={(e) => {
                              setInstallUsername(e.target.value);
                              setHasProfileRepo(null);
                            }}
                            placeholder="your-username"
                            className="h-10 min-w-0 flex-1 bg-transparent px-1 text-sm font-medium text-[#111110] placeholder:text-[#9c9a92] focus:outline-none"
                          />
                        </div>
                      </Field>

                      {hasProfileRepo === false && activeGithubUsername && (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-950">
                          <span>
                            No{' '}
                            <strong className="font-mono">
                              {activeGithubUsername}/{activeGithubUsername}
                            </strong>{' '}
                            profile repo found yet.
                          </span>
                          <a
                            href={createProfileRepoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-amber-900 underline underline-offset-2"
                          >
                            Create it first
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        </div>
                      )}

                      <div className="space-y-3 rounded-2xl border border-[#e4e2dc] bg-[#faf9f6] p-4">
                        {activeGithubUsername ? (
                          <a
                            href={newWorkflowUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="pressable flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0e7c66] px-4 text-sm font-semibold text-white shadow-xs hover:bg-[#0b6654] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e7c66]"
                          >
                            Install in {activeGithubUsername}/{activeGithubUsername}
                            <ExternalLink className="h-4 w-4" aria-hidden="true" />
                          </a>
                        ) : (
                          <Button
                            disabled
                            className="flex h-11 w-full cursor-not-allowed items-center justify-center rounded-xl bg-[#d6d4cc] px-4 text-sm font-semibold text-[#5c5b57]"
                          >
                            Enter your GitHub username above
                          </Button>
                        )}

                        <p className="text-center text-[11px] text-[#5c5b57]">
                          Opens GitHub with{' '}
                          <code className="rounded bg-[#eceae3] px-1 py-0.5 font-mono text-[10px] text-[#111110]">
                            .github/workflows/badges.yml
                          </code>{' '}
                          and commit message pre-filled. Just click{' '}
                          <strong className="text-[#111110]">Commit changes</strong>.
                        </p>

                        <ul className="space-y-2 border-t border-[#e4e2dc] pt-3 text-xs text-[#454440]">
                          <li className="flex items-start gap-2">
                            <Check
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0e7c66]"
                              aria-hidden="true"
                            />
                            <span>Runs automatically the instant you commit (no Actions tab)</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <Check
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0e7c66]"
                              aria-hidden="true"
                            />
                            <span>
                              Generates your SVG badges and adds them to{' '}
                              <code className="font-mono text-[11px]">README.md</code> automatically
                            </span>
                          </li>
                          <li className="flex items-start gap-2">
                            <Check
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0e7c66]"
                              aria-hidden="true"
                            />
                            <span>Refreshes your profile automatically every day at midnight UTC</span>
                          </li>
                        </ul>
                      </div>

                      {hasProfileRepo !== false && (
                        <div className="flex items-center justify-between text-[11px] text-[#6e6c65]">
                          <span>Need a GitHub profile repo first?</span>
                          <a
                            href={createProfileRepoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-[#111110] hover:underline"
                          >
                            Create {activeGithubUsername || 'username'}/
                            {activeGithubUsername || 'username'}
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        </div>
                      )}
                    </TabsPanel>

                    <TabsPanel value="cli" className="mt-5 space-y-3">
                      <p className="text-xs text-[#5c5b57]">
                        Generate SVGs locally with zero configuration. Replace{' '}
                        <code className="rounded bg-[#f2f1ec] px-1 py-0.5 font-mono text-[11px]">
                          --user
                        </code>{' '}
                        with{' '}
                        <code className="rounded bg-[#f2f1ec] px-1 py-0.5 font-mono text-[11px]">
                          --demo all
                        </code>{' '}
                        to test without a token.
                      </p>
                      <pre className="overflow-x-auto rounded-xl bg-[#111110] p-4 font-mono text-xs leading-relaxed text-slate-100">
                        <code>{cliCommand}</code>
                      </pre>
                      <div className="flex justify-end">
                        <Button
                          onClick={() => handleCopyText(cliCommand, 'CLI command')}
                          className="pressable inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#111110] px-4 text-xs font-semibold text-white hover:bg-[#2a2a28]"
                        >
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          Copy command
                        </Button>
                      </div>
                    </TabsPanel>

                    <TabsPanel value="yaml" className="mt-5 space-y-3">
                      <pre className="max-h-72 overflow-auto rounded-xl bg-[#111110] p-4 font-mono text-xs leading-relaxed text-slate-100">
                        <code>{workflowYaml}</code>
                      </pre>
                      <div className="flex justify-end">
                        <Button
                          onClick={() => handleCopyText(workflowYaml, 'Workflow YAML')}
                          className="pressable inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#111110] px-4 text-xs font-semibold text-white hover:bg-[#2a2a28]"
                        >
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          Copy YAML
                        </Button>
                      </div>
                    </TabsPanel>
                  </Tabs>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </section>

        <section aria-label="Choose a badge theme" className="mt-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xs font-semibold tracking-wider text-[#5c5b57] uppercase">
              Choose a theme (8 styles)
            </h2>
            <span className="text-xs text-[#6e6c65]">Click any style to preview live</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
            {THEME_GALLERY.map((item) => {
              const isSelected = theme === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTheme(item.id)}
                  aria-pressed={isSelected}
                  className={`theme-tile pressable group relative flex flex-col items-center rounded-2xl border p-3 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e7c66] ${
                    isSelected
                      ? 'border-[#111110] bg-white ring-1 ring-[#111110]'
                      : 'border-[#e4e2dc] bg-white/80 hover:border-[#c8c5bc] hover:bg-white'
                  }`}
                >
                  {isSelected && (
                    <span
                      className="absolute top-2 right-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#111110] text-white"
                      aria-hidden="true"
                    >
                      <Check className="h-2.5 w-2.5" />
                    </span>
                  )}
                  <div
                    className={`theme-thumb flex h-20 w-20 items-center justify-center rounded-xl ${
                      canvasBackdrop === 'dark' ? 'bg-[#0d1117]' : 'bg-[#f8fafc]'
                    }`}
                    dangerouslySetInnerHTML={{ __html: themeThumbnails[item.id] ?? '' }}
                  />
                  <span className="mt-2.5 text-xs font-semibold text-[#111110]">{item.name}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section id="badge-guide" aria-label="Badge guide" className="mt-12 scroll-mt-20">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-base font-bold tracking-[-0.02em] text-[#111110] sm:text-lg">
                All 20 badges
              </h2>
              <p className="mt-0.5 text-xs text-[#5c5b57]">
                Every achievement is calculated automatically from your GitHub activity.
              </p>
            </div>

            <div className="overflow-x-auto">
              <SegmentedControl
                aria-label="Filter badges by category"
                value={guideCategory}
                onValueChange={(next) => {
                  if (
                    next === 'all' ||
                    next === 'temporal' ||
                    next === 'language' ||
                    next === 'collaboration' ||
                    next === 'milestones'
                  ) {
                    setGuideCategory(next);
                  }
                }}
                className="rounded-xl bg-[#ebe9e1] p-1"
              >
                <SegmentedControlIndicator />
                {BADGE_GUIDE_FILTERS.map((filter) => (
                  <SegmentedControlItem
                    key={filter.value}
                    value={filter.value}
                    className="inline-flex h-7 cursor-pointer items-center whitespace-nowrap rounded-lg px-2.5 text-xs font-medium text-[#5c5b57] data-checked:text-[#111110]"
                  >
                    {filter.label}
                  </SegmentedControlItem>
                ))}
              </SegmentedControl>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {visibleGuideEntries.map((entry) => {
              const meta = badgeRegistry[entry.id];
              const evaluation = evaluationsById.get(entry.id);
              const showLiveStatus = dataSource !== 'demo' && evaluation !== undefined;
              return (
                <article
                  key={entry.id}
                  className="flex items-center gap-3.5 rounded-2xl border border-[#e4e2dc] bg-white p-3.5 shadow-[0_2px_10px_rgba(17,17,16,0.03)]"
                >
                  <div
                    className={`badge-guide-thumb flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-xl ${
                      canvasBackdrop === 'dark' ? 'bg-[#0d1117]' : 'bg-[#f8fafc]'
                    }`}
                    dangerouslySetInnerHTML={{ __html: badgeGuideThumbnails[entry.id] ?? '' }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="text-sm font-semibold tracking-[-0.015em] text-[#111110]">
                        {meta?.title ?? entry.id}
                      </h3>
                      <span className="rounded-full bg-[#f2f1ec] px-2 py-0.5 text-[10px] font-medium text-[#5c5b57]">
                        {BADGE_CATEGORY_LABELS[entry.category]}
                      </span>
                      {showLiveStatus && evaluation.unlocked && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                          <Check className="h-2.5 w-2.5" aria-hidden="true" />
                          Earned
                        </span>
                      )}
                      {showLiveStatus && !evaluation.unlocked && (
                        <span className="rounded-full bg-[#f5f4f0] px-2 py-0.5 text-[10px] font-medium text-[#7b7971]">
                          Locked
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#5c5b57]">{entry.rule}</p>
                    {showLiveStatus && evaluation.statLabel && (
                      <p className="mt-1 font-mono text-[11px] text-[#7b7971] tabular-nums">
                        @{profile.username}: {evaluation.statLabel}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
