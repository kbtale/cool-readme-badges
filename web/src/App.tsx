import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  KeyRound,
  LoaderCircle,
  Moon,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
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
  buildGithubActionsUrl,
  buildGithubEditReadmeUrl,
  buildGithubNewWorkflowUrl,
  generateCliCommand,
  generateReadmeSnippet,
  generateWorkflowYaml,
} from './utils/snippets.ts';

const THEME_GALLERY = [
  { id: 'sticker', name: 'Sticker', sampleBadge: 'starMagnet' },
  { id: 'characters', name: 'Characters', sampleBadge: 'nightOwl' },
  { id: 'clay', name: 'Clay', sampleBadge: 'marathoner' },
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

const ALL_BADGE_IDS = Object.keys(badgeRegistry);

export function App() {
  const [activeDemo, setActiveDemo] = useState<DemoProfileKey | null>('all');
  const [profile, setProfile] = useState<DeveloperProfile>(DEMO_PROFILES.all.profile);
  const [dataSource, setDataSource] = useState<'demo' | 'rest' | 'graphql'>('demo');
  const [limitedNote, setLimitedNote] = useState<string | null>(null);

  const [usernameInput, setUsernameInput] = useState('');
  const [installUsername, setInstallUsername] = useState('');
  const [tokenInput, setTokenInput] = useState('');
  const [inMemoryToken, setInMemoryToken] = useState('');
  const [installDialogOpen, setInstallDialogOpen] = useState(false);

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

  const effectivePalette = useMemo(() => {
    const themeDef = themeRegistry[theme] ?? themeRegistry.sticker!;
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
    if (dataSource !== 'demo') return profile.username;
    return '';
  }, [installUsername, dataSource, profile.username]);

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
  const readmeSnippet = useMemo(() => generateReadmeSnippet(exportConfig), [exportConfig]);
  const cliCommand = useMemo(() => generateCliCommand(exportConfig), [exportConfig]);

  const newWorkflowUrl = useMemo(
    () => buildGithubNewWorkflowUrl(activeGithubUsername, workflowYaml),
    [activeGithubUsername, workflowYaml]
  );
  const editReadmeUrl = useMemo(
    () => buildGithubEditReadmeUrl(activeGithubUsername),
    [activeGithubUsername]
  );
  const actionsUrl = useMemo(
    () => buildGithubActionsUrl(activeGithubUsername),
    [activeGithubUsername]
  );

  const hasCustomizations =
    columns !== 4 ||
    sortBy !== 'tier' ||
    outputMode !== 'grid' ||
    showLocked ||
    excludedBadges.length > 0 ||
    Object.keys(customTheme).length > 0;

  const handleSelectDemo = (key: DemoProfileKey) => {
    setActiveDemo(key);
    setProfile(DEMO_PROFILES[key].profile);
    setDataSource('demo');
    setLimitedNote(null);
    setFetchError(null);
  };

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
      setActiveDemo(null);
      setProfile(result.profile);
      setInstallUsername(result.profile.username);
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
    setShowLocked(false);
    setExcludedBadges([]);
    setCustomBg('');
    setCustomText('');
    setCustomAccent('');
    toast('Reset to defaults');
  };

  const brandThumb = themeThumbnails.sticker ?? '';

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
            <div
              className="h-7 w-7 overflow-hidden rounded-lg [&>svg]:h-7 [&>svg]:w-7"
              aria-hidden="true"
              dangerouslySetInnerHTML={{ __html: brandThumb }}
            />
            <span className="text-sm font-semibold tracking-[-0.02em] text-[#111110]">
              Cool Readme Badges
            </span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="https://github.com/kbtale/cool-readme-badges"
              target="_blank"
              rel="noreferrer"
              className="pressable inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#5c5b57] hover:bg-[#eceae3] hover:text-[#111110]"
            >
              GitHub
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>

            <Button
              onClick={() => setInstallDialogOpen(true)}
              className="pressable inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#111110] px-3.5 text-xs font-medium text-white hover:bg-[#2a2a28] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e7c66]"
            >
              Add to GitHub
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12">
        <section className="mx-auto max-w-2xl text-center">
          <h1 className="text-3xl font-bold tracking-[-0.035em] text-[#111110] sm:text-5xl sm:leading-[1.06]">
            GitHub badges for your README, in 3 clicks.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#5c5b57] sm:text-base">
            Enter your username, pick a style, and commit one workflow file. Zero hosting,
            auto-updated daily straight in your profile repo.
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
              onChange={(e) => setUsernameInput(e.target.value)}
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

          <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-xs text-[#6e6c65]">
            <span>Try a sample:</span>
            {DEMO_PROFILE_KEYS.map((key) => {
              const entry = DEMO_PROFILES[key];
              const isSelected = activeDemo === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSelectDemo(key)}
                  aria-pressed={isSelected}
                  className={`pressable rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                    isSelected
                      ? 'bg-[#111110] text-white'
                      : 'bg-[#ebe9e1] text-[#454440] hover:bg-[#dfddd4] hover:text-[#111110]'
                  }`}
                >
                  {entry.label}
                </button>
              );
            })}
          </div>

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

              <Dialog open={installDialogOpen} onOpenChange={setInstallDialogOpen}>
                <DialogTrigger className="pressable inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#0e7c66] px-4 text-xs font-semibold text-white shadow-xs hover:bg-[#0b6654] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e7c66]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Add to my GitHub Repo
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </DialogTrigger>
                <DialogBackdrop />
                <DialogContent>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <DialogTitle className="text-lg font-bold tracking-[-0.025em] text-[#111110]">
                        Add to your GitHub README in 3 clicks
                      </DialogTitle>
                      <DialogDescription className="mt-1 text-xs leading-relaxed text-[#5c5b57]">
                        GitHub Actions runs daily inside your profile repo and commits fresh SVG
                        badges automatically.
                      </DialogDescription>
                    </div>
                    <DialogClose
                      aria-label="Close install dialog"
                      className="pressable rounded-lg p-1.5 text-[#5c5b57] hover:bg-[#f2f1ec] hover:text-[#111110]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </DialogClose>
                  </div>

                  <Tabs defaultValue="github" className="mt-5">
                    <TabsList
                      aria-label="Install method"
                      className="rounded-xl bg-[#f2f1ec] p-1"
                    >
                      <TabsIndicator />
                      <TabsTab
                        value="github"
                        className="h-8 cursor-pointer rounded-lg px-3 text-xs font-medium text-[#5c5b57] data-selected:text-[#111110]"
                      >
                        GitHub Action (3 clicks)
                      </TabsTab>
                      <TabsTab
                        value="cli"
                        className="h-8 cursor-pointer rounded-lg px-3 text-xs font-medium text-[#5c5b57] data-selected:text-[#111110]"
                      >
                        Local CLI
                      </TabsTab>
                      <TabsTab
                        value="yaml"
                        className="h-8 cursor-pointer rounded-lg px-3 text-xs font-medium text-[#5c5b57] data-selected:text-[#111110]"
                      >
                        Raw YAML
                      </TabsTab>
                    </TabsList>

                    <TabsPanel value="github" className="mt-5 space-y-4">
                      <Field>
                        <FieldLabel className="block text-xs font-semibold text-[#111110]">
                          Your GitHub username
                        </FieldLabel>
                        <div className="mt-1.5 flex items-center rounded-xl border border-[#dcdad2] bg-[#faf9f6] px-3 focus-within:border-[#111110] focus-within:bg-white">
                          <span className="text-xs font-medium text-[#8a8880]">github.com/</span>
                          <Input
                            value={installUsername}
                            onChange={(e) => setInstallUsername(e.target.value)}
                            placeholder={
                              dataSource !== 'demo' ? profile.username : 'your-username'
                            }
                            className="h-9 min-w-0 flex-1 bg-transparent px-1 text-sm font-medium text-[#111110] placeholder:text-[#9c9a92] focus:outline-none"
                          />
                        </div>
                      </Field>

                      <div className="space-y-3">
                        <div className="rounded-2xl border border-[#e4e2dc] bg-[#faf9f6] p-4">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#111110] text-xs font-bold text-white">
                                1
                              </span>
                              <div>
                                <div className="text-xs font-semibold text-[#111110]">
                                  Create the workflow file
                                </div>
                                <div className="text-[11px] text-[#5c5b57]">
                                  Opens GitHub with .github/workflows/badges.yml pre-filled
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <a
                              href={newWorkflowUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="pressable inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#111110] px-4 text-xs font-semibold text-white hover:bg-[#2a2a28]"
                            >
                              Open pre-filled workflow on GitHub
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                            <Button
                              onClick={() => handleCopyText(workflowYaml, 'Workflow YAML')}
                              className="pressable inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#dcdad2] bg-white px-3 text-xs font-medium text-[#111110] hover:bg-[#f2f1ec]"
                            >
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              Copy YAML
                            </Button>
                          </div>
                        </div>

                        <div className="rounded-2xl border border-[#e4e2dc] bg-[#faf9f6] p-4">
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#111110] text-xs font-bold text-white">
                              2
                            </span>
                            <div>
                              <div className="text-xs font-semibold text-[#111110]">
                                Paste this into your README.md
                              </div>
                              <div className="text-[11px] text-[#5c5b57]">
                                {injectReadme
                                  ? 'The Action will fill everything between these two markers'
                                  : 'Displays your generated SVG badge grid'}
                              </div>
                            </div>
                          </div>
                          <pre className="mt-3 overflow-x-auto rounded-xl bg-[#111110] px-3.5 py-2.5 font-mono text-xs text-slate-100">
                            <code>{readmeSnippet}</code>
                          </pre>
                          <div className="mt-2.5 flex flex-wrap items-center gap-2">
                            <Button
                              onClick={() => handleCopyText(readmeSnippet, 'README snippet')}
                              className="pressable inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#dcdad2] bg-white px-3 text-xs font-medium text-[#111110] hover:bg-[#f2f1ec]"
                            >
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              Copy Markdown
                            </Button>
                            <a
                              href={editReadmeUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="pressable inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#0e7c66] hover:bg-emerald-50"
                            >
                              Edit README.md on GitHub
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#e4e2dc] bg-[#faf9f6] p-4">
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0e7c66] text-xs font-bold text-white">
                              3
                            </span>
                            <div>
                              <div className="text-xs font-semibold text-[#111110]">
                                Run it now in Actions
                              </div>
                              <div className="text-[11px] text-[#5c5b57]">
                                Click Run workflow once, or let it auto-run at midnight UTC
                              </div>
                            </div>
                          </div>
                          <a
                            href={actionsUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="pressable inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-[#dcdad2] bg-white px-3 text-xs font-medium text-[#111110] hover:bg-[#f2f1ec]"
                          >
                            Actions
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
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
      </main>
    </div>
  );
}
