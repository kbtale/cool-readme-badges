import { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  KeyRound,
  LoaderCircle,
  Moon,
  RotateCcw,
  Search,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@ui-sdk/react/dialog';
import { OverlayHost } from '@ui-sdk/react/overlays';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@ui-sdk/react/select';
import { Switch, SwitchThumb } from '@ui-sdk/react/switch';
import { Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs';
import { toast } from '@ui-sdk/react/toast';

import {
  evaluateAllBadges,
  filterAndSortBadges,
  type BadgeSortBy,
} from '@engine/calculators/index.js';
import {
  DEMO_PROFILE_KEYS,
  DEMO_PROFILES,
  type DemoProfileKey,
} from '@engine/fetcher/demoProfiles.js';
import { fetchPublicGithubProfile } from '@engine/fetcher/restFallback.js';
import type { DeveloperProfile } from '@engine/fetcher/types.js';
import {
  DEFAULT_GRID_CONFIG,
  badgeRegistry,
  generateSVG,
  isValidHexColor,
  themeRegistry,
  type ThemeConfig,
} from '@engine/renderer/index.js';

import { getContrastRating, getContrastRatio } from './utils/contrast.ts';
import {
  generateCliCommand,
  generateReadmeSnippet,
  generateWorkflowYaml,
} from './utils/snippets.ts';

const THEME_CARDS = [
  { id: 'sticker', name: 'Sticker', detail: 'Die-cut vinyl badge look' },
  { id: 'basic', name: 'Basic', detail: 'GitHub native square tiles' },
  { id: 'minimal', name: 'Minimal', detail: 'Editorial Swiss flat tiles' },
  { id: 'retro-pixel', name: 'Retro Pixel', detail: '8-bit sprites and plaques' },
  { id: 'high-contrast', name: 'High Contrast', detail: 'WCAG AAA 7:1 clarity' },
  { id: 'clay', name: 'Clay', detail: 'Soft tactile 3D clay tiles' },
  { id: 'characters', name: 'Characters', detail: 'Custom mascot illustrations' },
  { id: 'blueprint', name: 'Blueprint', detail: 'Technical drafting grid' },
] as const;

const COLOR_MODE_ITEMS = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
  { value: 'auto', label: 'Auto (prefers-color-scheme)' },
];

const COLUMN_ITEMS = [
  { value: '1', label: '1 column' },
  { value: '2', label: '2 columns' },
  { value: '3', label: '3 columns' },
  { value: '4', label: '4 columns' },
  { value: '5', label: '5 columns' },
  { value: '6', label: '6 columns' },
];

const SORT_ITEMS = [
  { value: 'default', label: 'Default order' },
  { value: 'tier', label: 'Highest tier first' },
  { value: 'category', label: 'Group by category' },
];

const OUTPUT_MODE_ITEMS = [
  { value: 'grid', label: 'Single Grid SVG' },
  { value: 'individual', label: 'Individual SVGs per badge' },
];

const ALL_BADGE_IDS = Object.keys(badgeRegistry);

export function App() {
  const [activeDemo, setActiveDemo] = useState<DemoProfileKey | null>('all');
  const [profile, setProfile] = useState<DeveloperProfile>(DEMO_PROFILES.all.profile);
  const [dataSource, setDataSource] = useState<'demo' | 'rest' | 'graphql'>('demo');
  const [limitedNote, setLimitedNote] = useState<string | null>(null);

  const [usernameInput, setUsernameInput] = useState('');
  const [tokenInput, setTokenInput] = useState('');
  const [inMemoryToken, setInMemoryToken] = useState('');
  const [tokenDialogOpen, setTokenDialogOpen] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [theme, setTheme] = useState<string>('sticker');
  const [colorMode, setColorMode] = useState<'dark' | 'light' | 'auto'>('dark');
  const [canvasBackdrop, setCanvasBackdrop] = useState<'dark' | 'light'>('dark');
  const [columns, setColumns] = useState<number>(4);
  const [sortBy, setSortBy] = useState<BadgeSortBy>('tier');
  const [outputMode, setOutputMode] = useState<'grid' | 'individual'>('grid');
  const [showLocked, setShowLocked] = useState<boolean>(false);
  const [injectReadme, setInjectReadme] = useState<boolean>(true);
  const [maxBadgesInput, setMaxBadgesInput] = useState<string>('');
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

  const parsedMaxBadges = useMemo(() => {
    const num = Number.parseInt(maxBadgesInput, 10);
    return Number.isFinite(num) && num > 0 ? num : null;
  }, [maxBadgesInput]);

  const allEvaluations = useMemo(() => evaluateAllBadges(profile), [profile]);

  const selectedBadges = useMemo(
    () =>
      filterAndSortBadges(allEvaluations, {
        sortBy,
        showLocked,
        ...(excludedBadges.length > 0 ? { excludeBadges: excludedBadges } : {}),
        ...(parsedMaxBadges !== null ? { maxBadges: parsedMaxBadges } : {}),
      }),
    [allEvaluations, sortBy, showLocked, excludedBadges, parsedMaxBadges]
  );

  const renderedSvg = useMemo(
    () =>
      generateSVG(selectedBadges, theme, colorMode, customTheme, {
        ...DEFAULT_GRID_CONFIG,
        columns,
      }),
    [selectedBadges, theme, colorMode, customTheme, columns]
  );

  const tierCounts = useMemo(() => {
    const counts = { obsidian: 0, gold: 0, silver: 0, bronze: 0 };
    for (const badge of allEvaluations) {
      if (badge.tier) {
        counts[badge.tier]++;
      }
    }
    return counts;
  }, [allEvaluations]);

  const effectivePalette = useMemo(() => {
    const themeDef = themeRegistry[theme] ?? themeRegistry.basic!;
    const modeKey = colorMode === 'light' || (colorMode === 'auto' && canvasBackdrop === 'light') ? 'light' : 'dark';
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

  const exportConfig = useMemo(
    () => ({
      username: profile.username,
      theme,
      colorMode,
      columns,
      sortBy,
      showLocked,
      outputMode,
      maxBadges: parsedMaxBadges,
      excludeBadges: excludedBadges,
      customTheme,
      injectReadme,
    }),
    [
      profile.username,
      theme,
      colorMode,
      columns,
      sortBy,
      showLocked,
      outputMode,
      parsedMaxBadges,
      excludedBadges,
      customTheme,
      injectReadme,
    ]
  );

  const workflowYaml = useMemo(() => generateWorkflowYaml(exportConfig), [exportConfig]);
  const readmeSnippet = useMemo(() => generateReadmeSnippet(exportConfig), [exportConfig]);
  const cliCommand = useMemo(() => generateCliCommand(exportConfig), [exportConfig]);

  const handleSelectDemo = (key: DemoProfileKey) => {
    setActiveDemo(key);
    setProfile(DEMO_PROFILES[key].profile);
    setDataSource('demo');
    setLimitedNote(null);
    setFetchError(null);
  };

  const handleFetchUser = async (event: React.FormEvent) => {
    event.preventDefault();
    const targetUser = usernameInput.trim().replace(/^@/, '');
    if (!targetUser) {
      setFetchError('Enter a GitHub username to preview live badges.');
      return;
    }

    setIsLoading(true);
    setFetchError(null);

    try {
      const result = await fetchPublicGithubProfile(targetUser, inMemoryToken || undefined);
      setActiveDemo(null);
      setProfile(result.profile);
      setDataSource(result.source);
      setLimitedNote(result.limitedDataNote ?? null);
      toast.success(`Loaded badges for @${result.profile.username}`);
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
      toast.success(`${label} copied to clipboard`);
    } catch {
      toast.error('Clipboard access unavailable in this browser context');
    }
  };

  const handleDownloadSvg = () => {
    const blob = new Blob([renderedSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${profile.username || 'badges'}-${theme}.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success('SVG downloaded');
  };

  const toggleBadgeVisibility = (badgeId: string) => {
    setExcludedBadges((prev) =>
      prev.includes(badgeId) ? prev.filter((id) => id !== badgeId) : [...prev, badgeId]
    );
  };

  const handleResetPalette = () => {
    setCustomBg('');
    setCustomText('');
    setCustomAccent('');
    toast.success('Custom palette reset to theme defaults');
  };

  const unlockedTotal = allEvaluations.filter((b) => b.unlocked).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <OverlayHost />

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold tracking-tight text-white">
              CRB
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-sm font-semibold tracking-tight text-slate-900">
                Cool Readme Badges Studio
              </h1>
              <p className="text-xs text-slate-500">
                Live SVG badge workbench and GitHub Actions workflow generator
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Dialog open={tokenDialogOpen} onOpenChange={setTokenDialogOpen}>
              <DialogTrigger className="pressable inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">
                <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                {inMemoryToken ? 'Token active' : 'GraphQL token'}
              </DialogTrigger>
              <DialogBackdrop />
              <DialogContent>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <DialogTitle className="text-base font-semibold text-slate-900">
                      Optional GitHub GraphQL Token
                    </DialogTitle>
                    <DialogDescription className="mt-1 text-xs leading-relaxed text-slate-600">
                      Unlocks full 365-day streaks, commit-hour timestamps, and PR review counts.
                      Held strictly in browser memory, never saved to localStorage, and sent only
                      directly to api.github.com/graphql.
                    </DialogDescription>
                  </div>
                  <DialogClose
                    aria-label="Close token dialog"
                    className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </DialogClose>
                </div>

                <div className="mt-4 space-y-3">
                  <label className="block text-xs font-medium text-slate-700">
                    Personal Access Token (read:user)
                    <input
                      type="password"
                      value={tokenInput}
                      onChange={(e) => setTokenInput(e.target.value)}
                      placeholder="ghp_..."
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                    />
                  </label>
                  <div className="flex items-center justify-end gap-2 pt-2">
                    {inMemoryToken && (
                      <button
                        type="button"
                        onClick={() => {
                          setInMemoryToken('');
                          setTokenInput('');
                          setTokenDialogOpen(false);
                          toast.success('In-memory token cleared');
                        }}
                        className="pressable rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Clear token
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setInMemoryToken(tokenInput.trim());
                        setTokenDialogOpen(false);
                        toast.success(
                          tokenInput.trim()
                            ? 'Token active for this session'
                            : 'Token cleared'
                        );
                      }}
                      className="pressable rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-teal-800"
                    >
                      Save in memory
                    </button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            <a
              href="https://github.com/kbtale/cool-readme-badges"
              target="_blank"
              rel="noreferrer"
              className="pressable inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              GitHub
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Demo profiles">
            <span className="mr-1 text-xs font-medium text-slate-500">Demos:</span>
            {DEMO_PROFILE_KEYS.map((key) => {
              const entry = DEMO_PROFILES[key];
              const isSelected = activeDemo === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSelectDemo(key)}
                  aria-pressed={isSelected}
                  className={`pressable h-8 rounded-md border px-2.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                    isSelected
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {entry.label}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleFetchUser} className="flex w-full items-center gap-2 sm:w-auto">
            <div className="relative flex-1 sm:w-60">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                aria-label="GitHub username"
                placeholder="GitHub username (e.g. torvalds)"
                className="h-8 w-full rounded-md border border-slate-300 bg-white pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="pressable inline-flex h-8 items-center gap-1.5 rounded-md bg-teal-700 px-3 text-xs font-medium text-white hover:bg-teal-800 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              {isLoading ? (
                <>
                  <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  Fetching
                </>
              ) : (
                'Preview'
              )}
            </button>
          </form>
        </div>
      </div>

      <main className="mx-auto grid max-w-[1400px] grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-slate-900">@{profile.username}</span>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  {dataSource === 'demo'
                    ? 'Demo'
                    : dataSource === 'graphql'
                      ? 'GraphQL'
                      : 'Public REST'}
                </span>
                <span className="text-xs text-slate-500">
                  {unlockedTotal} / 20 unlocked ({selectedBadges.length} shown)
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  title="Text vs background contrast ratio"
                  className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-semibold ${
                    contrastRating === 'Low'
                      ? 'border-amber-300 bg-amber-50 text-amber-900'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  }`}
                >
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  {contrastRatio ? `${contrastRatio.toFixed(1)}:1 ${contrastRating}` : 'Contrast'}
                </span>

                <div
                  className="inline-flex rounded-md border border-slate-200 bg-slate-100 p-0.5"
                  role="group"
                  aria-label="README canvas backdrop"
                >
                  <button
                    type="button"
                    onClick={() => setCanvasBackdrop('dark')}
                    aria-pressed={canvasBackdrop === 'dark'}
                    className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium ${
                      canvasBackdrop === 'dark'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Moon className="h-3 w-3" aria-hidden="true" />
                    Dark
                  </button>
                  <button
                    type="button"
                    onClick={() => setCanvasBackdrop('light')}
                    aria-pressed={canvasBackdrop === 'light'}
                    className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium ${
                      canvasBackdrop === 'light'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Sun className="h-3 w-3" aria-hidden="true" />
                    Light
                  </button>
                </div>
              </div>
            </div>

            {fetchError && (
              <div
                role="alert"
                className="border-b border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800"
              >
                {fetchError}
              </div>
            )}

            {limitedNote && (
              <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">
                {limitedNote}
              </div>
            )}

            <div
              className={`studio-svg-stage flex min-h-[260px] items-center justify-center overflow-x-auto p-6 transition-colors duration-200 ${
                canvasBackdrop === 'dark' ? 'bg-[#0d1117]' : 'bg-white'
              }`}
              dangerouslySetInnerHTML={{ __html: renderedSvg }}
            />

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                <span>Obsidian: {tierCounts.obsidian}</span>
                <span>Gold: {tierCounts.gold}</span>
                <span>Silver: {tierCounts.silver}</span>
                <span>Bronze: {tierCounts.bronze}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyText(renderedSvg, 'SVG markup')}
                  className="pressable inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy SVG
                </button>
                <button
                  type="button"
                  onClick={handleDownloadSvg}
                  className="pressable inline-flex h-8 items-center gap-1.5 rounded-md bg-slate-900 px-3 text-xs font-medium text-white hover:bg-slate-800"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Download SVG
                </button>
              </div>
            </div>
          </section>

          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <Tabs defaultValue="workflow">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-2.5">
                <TabsList
                  aria-label="Export snippets"
                  className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
                >
                  <TabsTab
                    value="workflow"
                    className="rounded-md px-3 py-1 text-xs font-medium text-slate-600 data-selected:bg-white data-selected:text-slate-900 data-selected:shadow-xs"
                  >
                    .github/workflows/badges.yml
                  </TabsTab>
                  <TabsTab
                    value="readme"
                    className="rounded-md px-3 py-1 text-xs font-medium text-slate-600 data-selected:bg-white data-selected:text-slate-900 data-selected:shadow-xs"
                  >
                    README.md
                  </TabsTab>
                  <TabsTab
                    value="cli"
                    className="rounded-md px-3 py-1 text-xs font-medium text-slate-600 data-selected:bg-white data-selected:text-slate-900 data-selected:shadow-xs"
                  >
                    Local CLI
                  </TabsTab>
                </TabsList>
              </div>

              <TabsPanel value="workflow" className="p-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-slate-500">
                    Commit this file in your profile repository to update badges daily.
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyText(workflowYaml, 'Workflow YAML')}
                    className="pressable inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy YAML
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs leading-relaxed text-slate-100">
                  <code className="bg-transparent p-0 text-slate-100">{workflowYaml}</code>
                </pre>
              </TabsPanel>

              <TabsPanel value="readme" className="p-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-slate-500">
                    Paste this snippet into your profile README.md.
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyText(readmeSnippet, 'README snippet')}
                    className="pressable inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy Markdown
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs leading-relaxed text-slate-100">
                  <code className="bg-transparent p-0 text-slate-100">{readmeSnippet}</code>
                </pre>
              </TabsPanel>

              <TabsPanel value="cli" className="p-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-slate-500">
                    Run locally with GITHUB_TOKEN set, or replace --user with --demo all.
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyText(cliCommand, 'CLI command')}
                    className="pressable inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy CLI
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs leading-relaxed text-slate-100">
                  <code className="bg-transparent p-0 text-slate-100">{cliCommand}</code>
                </pre>
              </TabsPanel>
            </Tabs>
          </section>
        </div>

        <aside className="space-y-5 rounded-xl border border-slate-200 bg-white p-5">
          <div>
            <h2 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Theme
            </h2>
            <div className="mt-2.5 grid grid-cols-2 gap-2" role="group" aria-label="SVG theme">
              {THEME_CARDS.map((item) => {
                const active = theme === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTheme(item.id)}
                    aria-pressed={active}
                    className={`pressable rounded-lg border p-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                      active
                        ? 'border-teal-700 bg-teal-50/70 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-xs font-semibold">{item.name}</div>
                    <div className="mt-0.5 text-[11px] text-slate-500">{item.detail}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Select
              items={COLOR_MODE_ITEMS}
              value={colorMode}
              onValueChange={(next) => {
                if (next === 'dark' || next === 'light' || next === 'auto') {
                  setColorMode(next);
                  if (next === 'dark' || next === 'light') {
                    setCanvasBackdrop(next);
                  }
                }
              }}
            >
              <SelectLabel className="mb-1 block text-xs font-medium text-slate-700">
                Color mode
              </SelectLabel>
              <SelectTrigger className="flex h-9 w-full items-center justify-between rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900">
                <SelectValue />
                <ChevronDown className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              </SelectTrigger>
              <SelectContent>
                {COLOR_MODE_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                    <SelectItemIndicator>
                      <Check className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                    </SelectItemIndicator>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              items={COLUMN_ITEMS}
              value={String(columns)}
              onValueChange={(next) => {
                if (next) setColumns(Number(next));
              }}
            >
              <SelectLabel className="mb-1 block text-xs font-medium text-slate-700">
                Columns
              </SelectLabel>
              <SelectTrigger className="flex h-9 w-full items-center justify-between rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900">
                <SelectValue />
                <ChevronDown className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              </SelectTrigger>
              <SelectContent>
                {COLUMN_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                    <SelectItemIndicator>
                      <Check className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                    </SelectItemIndicator>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Select
              items={SORT_ITEMS}
              value={sortBy}
              onValueChange={(next) => {
                if (next === 'default' || next === 'tier' || next === 'category') {
                  setSortBy(next);
                }
              }}
            >
              <SelectLabel className="mb-1 block text-xs font-medium text-slate-700">
                Sort by
              </SelectLabel>
              <SelectTrigger className="flex h-9 w-full items-center justify-between rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900">
                <SelectValue />
                <ChevronDown className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              </SelectTrigger>
              <SelectContent>
                {SORT_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                    <SelectItemIndicator>
                      <Check className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                    </SelectItemIndicator>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              items={OUTPUT_MODE_ITEMS}
              value={outputMode}
              onValueChange={(next) => {
                if (next === 'grid' || next === 'individual') {
                  setOutputMode(next);
                }
              }}
            >
              <SelectLabel className="mb-1 block text-xs font-medium text-slate-700">
                Output mode
              </SelectLabel>
              <SelectTrigger className="flex h-9 w-full items-center justify-between rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900">
                <SelectValue />
                <ChevronDown className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              </SelectTrigger>
              <SelectContent>
                {OUTPUT_MODE_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                    <SelectItemIndicator>
                      <Check className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                    </SelectItemIndicator>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3 border-t border-slate-200 pt-4">
            <div className="flex items-center justify-between">
              <label htmlFor="max-badges-input" className="text-xs font-medium text-slate-700">
                Max badges (optional)
              </label>
              <input
                id="max-badges-input"
                type="number"
                min={1}
                max={20}
                value={maxBadgesInput}
                onChange={(e) => setMaxBadgesInput(e.target.value)}
                placeholder="All"
                className="h-8 w-20 rounded-md border border-slate-300 px-2 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
              />
            </div>

            <label className="flex items-center justify-between gap-3 text-xs font-medium text-slate-700">
              <span>Show locked progress cards</span>
              <Switch checked={showLocked} onCheckedChange={setShowLocked}>
                <SwitchThumb />
              </Switch>
            </label>

            <label className="flex items-center justify-between gap-3 text-xs font-medium text-slate-700">
              <span>Auto-inject README markers</span>
              <Switch checked={injectReadme} onCheckedChange={setInjectReadme}>
                <SwitchThumb />
              </Switch>
            </label>
          </div>

          <div className="space-y-2.5 border-t border-slate-200 pt-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Custom Palette
              </h2>
              {(customBg || customText || customAccent) && (
                <button
                  type="button"
                  onClick={handleResetPalette}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-700 hover:underline"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  Reset
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <label className="block text-[11px] font-medium text-slate-600">
                Background
                <div className="mt-1 flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-1.5 py-1">
                  <input
                    type="color"
                    aria-label="Background color picker"
                    value={isValidHexColor(customBg) ? customBg : effectivePalette.bg}
                    onChange={(e) => setCustomBg(e.target.value)}
                    className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0"
                  />
                  <input
                    type="text"
                    value={customBg}
                    onChange={(e) => setCustomBg(e.target.value)}
                    placeholder={effectivePalette.bg}
                    className="w-full min-w-0 font-mono text-[11px] text-slate-800 focus:outline-none"
                  />
                </div>
              </label>

              <label className="block text-[11px] font-medium text-slate-600">
                Text
                <div className="mt-1 flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-1.5 py-1">
                  <input
                    type="color"
                    aria-label="Text color picker"
                    value={isValidHexColor(customText) ? customText : effectivePalette.text}
                    onChange={(e) => setCustomText(e.target.value)}
                    className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0"
                  />
                  <input
                    type="text"
                    value={customText}
                    onChange={(e) => setCustomText(e.target.value)}
                    placeholder={effectivePalette.text}
                    className="w-full min-w-0 font-mono text-[11px] text-slate-800 focus:outline-none"
                  />
                </div>
              </label>

              <label className="block text-[11px] font-medium text-slate-600">
                Accent
                <div className="mt-1 flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-1.5 py-1">
                  <input
                    type="color"
                    aria-label="Accent color picker"
                    value={isValidHexColor(customAccent) ? customAccent : effectivePalette.accent}
                    onChange={(e) => setCustomAccent(e.target.value)}
                    className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0"
                  />
                  <input
                    type="text"
                    value={customAccent}
                    onChange={(e) => setCustomAccent(e.target.value)}
                    placeholder={effectivePalette.accent}
                    className="w-full min-w-0 font-mono text-[11px] text-slate-800 focus:outline-none"
                  />
                </div>
              </label>
            </div>
          </div>

          <div className="space-y-2 border-t border-slate-200 pt-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Badge Curation
              </h2>
              {excludedBadges.length > 0 && (
                <button
                  type="button"
                  onClick={() => setExcludedBadges([])}
                  className="text-[11px] font-medium text-teal-700 hover:underline"
                >
                  Show all
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ALL_BADGE_IDS.map((id) => {
                const meta = badgeRegistry[id]!;
                const isExcluded = excludedBadges.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleBadgeVisibility(id)}
                    aria-pressed={!isExcluded}
                    className={`pressable rounded-md border px-2 py-1 text-[11px] font-medium ${
                      isExcluded
                        ? 'border-slate-200 bg-slate-50 text-slate-400 line-through'
                        : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {meta.title}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
