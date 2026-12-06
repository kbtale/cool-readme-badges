import { useEffect, useMemo, useState } from 'react';
import {
  AlignLeft,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Check,
  ChevronDown,
  Contrast,
  Copy,
  Download,
  ExternalLink,
  KeyRound,
  LoaderCircle,
  LogOut,
  Moon,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  SlidersHorizontal,
  Star,
  Sun,
  Terminal,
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
import { Field, FieldLabel } from '@ui-sdk/react/field';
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
import { Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs';
import { Toast, ToastRegion, ToastTitle, toast } from '@ui-sdk/react/toast';

import {
  evaluateAllBadges,
  filterAndSortBadges,
  type BadgeCategory,
  type BadgeSortBy,
  type BadgeTier,
} from '@engine/calculators/index.js';
import { DEMO_PROFILES } from '@engine/fetcher/demoProfiles.js';
import { fetchPublicGithubProfile } from '@engine/fetcher/restFallback.js';
import type { DeveloperProfile } from '@engine/fetcher/types.js';
import {
  DEFAULT_GRID_CONFIG,
  badgeRegistry,
  generateSVG,
  isValidHexColor,
  renderMaterialSwatchSvg,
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

function GithubMark({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

const THEME_GALLERY = [
  { id: 'clay', name: 'Clay', sampleBadge: 'marathoner', isDefault: true },
  { id: 'sticker', name: 'Sticker', sampleBadge: 'starMagnet', isDefault: false },
  { id: 'characters', name: 'Characters', sampleBadge: 'nightOwl', isDefault: false },
  { id: 'retro-pixel', name: 'Retro Pixel', sampleBadge: 'sprinter', isDefault: false },
  { id: 'blueprint', name: 'Blueprint', sampleBadge: 'explorer', isDefault: false },
  { id: 'basic', name: 'Basic', sampleBadge: 'polyglot', isDefault: false },
  { id: 'minimal', name: 'Minimal', sampleBadge: 'codeDiet', isDefault: false },
  { id: 'high-contrast', name: 'High Contrast', sampleBadge: 'mergeMaster', isDefault: false },
] as const;

const SORT_OPTIONS = [
  { value: 'tier', label: 'Top activity first' },
  { value: 'default', label: 'Default order' },
  { value: 'category', label: 'Group by category' },
];

const PLACEMENT_OPTIONS: Array<{ value: ReadmePlacement; label: string }> = [
  { value: 'top', label: 'Top' },
  { value: 'after-heading', label: 'After heading' },
  { value: 'bottom', label: 'Bottom' },
];

type BadgeGuideFilter = 'all' | 'rest' | 'graphql-only' | BadgeCategory;

const BADGE_CATEGORY_LABELS: Record<BadgeCategory, string> = {
  temporal: 'Temporal',
  language: 'Language',
  collaboration: 'Collaboration',
  milestones: 'Milestones',
  craft: 'Craft',
};

const BADGE_GUIDE_FILTERS: Array<{ value: BadgeGuideFilter; label: string }> = [
  { value: 'all', label: 'All (30)' },
  { value: 'rest', label: 'Instant preview (18)' },
  { value: 'craft', label: 'Craft' },
  { value: 'milestones', label: 'Milestones' },
  { value: 'collaboration', label: 'Collaboration' },
  { value: 'language', label: 'Language' },
  { value: 'temporal', label: 'Temporal' },
  { value: 'graphql-only', label: 'App required (3)' },
];

const QUICK_SAMPLE_USERS = ['sindresorhus', 'gaearon', 'torvalds'] as const;

const TIER_STYLES: ReadonlyArray<{
  key: BadgeTier;
  label: string;
  finish: string;
  stepSurface: string;
  stepValue: string;
  stepLabel: string;
  activeRing: string;
}> = [
  {
    key: 'base',
    label: 'Base',
    finish: 'Clean signature tile · First unlock',
    stepSurface:
      'border-[#e2dfd6] bg-white hover:border-[#c9c5b8]',
    stepValue: 'text-[#1c1b18]',
    stepLabel: 'text-[#78766d]',
    activeRing: 'ring-1 ring-[#64748b] shadow-xs',
  },
  {
    key: 'bronze',
    label: 'Bronze',
    finish: 'Hand-forged architectural bronze',
    stepSurface:
      'border-[#d9a87a]/55 bg-gradient-to-b from-[#fefaf5] to-[#f6e4ce] hover:border-[#b56c32]/70',
    stepValue: 'text-[#3a1c08]',
    stepLabel: 'text-[#8c4f1e]',
    activeRing: 'ring-1 ring-[#ad6329] shadow-xs',
  },
  {
    key: 'silver',
    label: 'Silver',
    finish: 'Anisotropic brushed titanium',
    stepSurface:
      'border-[#a8bacf]/60 bg-gradient-to-b from-[#fbfdff] to-[#e4ecf6] hover:border-[#687d99]/75',
    stepValue: 'text-[#0e1c2f]',
    stepLabel: 'text-[#4c607a]',
    activeRing: 'ring-1 ring-[#64748b] shadow-xs',
  },
  {
    key: 'gold',
    label: 'Gold',
    finish: '24K satin-milled sovereign bullion',
    stepSurface:
      'border-[#dbb035]/60 bg-gradient-to-b from-[#fffef5] to-[#faeba8] hover:border-[#b07b08]/80',
    stepValue: 'text-[#362103]',
    stepLabel: 'text-[#8c6106]',
    activeRing: 'ring-1 ring-[#b07b08] shadow-xs',
  },
  {
    key: 'obsidian',
    label: 'Obsidian',
    finish: 'Conchoidal volcanic dark-purple glass',
    stepSurface:
      'border-[#9f75e8]/55 bg-gradient-to-b from-[#f7f2fe] to-[#e4d2fa] hover:border-[#6d28d9]/75',
    stepValue: 'text-[#180533]',
    stepLabel: 'text-[#5b21b6]',
    activeRing: 'ring-1 ring-[#551eb0] shadow-xs',
  },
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
    id: 'stackSpecialist',
    category: 'language',
    rule: 'Own 15+ original repositories built with your top primary language.',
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
    id: 'stargazer',
    category: 'collaboration',
    rule: 'Starred 100+ repositories across GitHub.',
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
  {
    id: 'githubVeteran',
    category: 'milestones',
    rule: 'Active GitHub account for 5+ years.',
  },
  {
    id: 'prolificBuilder',
    category: 'milestones',
    rule: 'Published 25+ original public repositories.',
  },
  {
    id: 'forkMagnet',
    category: 'milestones',
    rule: '25+ total forks across your owned original repositories.',
  },
  {
    id: 'liveShipper',
    category: 'craft',
    rule: 'Own 5+ active original repositories with a live homepage URL.',
  },
  {
    id: 'openSourceCitizen',
    category: 'craft',
    rule: 'Own 5+ licensed original repositories with at least 5 stars each.',
  },
  {
    id: 'longTermMaintainer',
    category: 'craft',
    rule: 'Maintained a 5+ star repository with pushes spanning 2+ years.',
  },
  {
    id: 'activeFleet',
    category: 'craft',
    rule: 'Pushed to 6+ active original repositories within the last 60 days.',
  },
  {
    id: 'topicTagger',
    category: 'craft',
    rule: 'Tagged 5+ owned repositories with at least 15 unique GitHub topics.',
  },
];

const TOTAL_BADGE_COUNT = Object.keys(badgeRegistry).length;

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
  const [guideQuery, setGuideQuery] = useState('');
  const [guideTierOverrides, setGuideTierOverrides] = useState<Record<string, BadgeTier>>({});
  const [repoStars, setRepoStars] = useState<number | null>(null);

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
  const [colorMode, setColorMode] = useState<'dark' | 'light' | 'auto'>('light');
  const [canvasBackdrop, setCanvasBackdrop] = useState<'dark' | 'light'>('light');
  const [placement, setPlacement] = useState<ReadmePlacement>('top');
  const [columns, setColumns] = useState<number>(6);
  const [sortBy, setSortBy] = useState<BadgeSortBy>('tier');
  const [outputMode, setOutputMode] = useState<'grid' | 'individual'>('grid');
  const [showLocked, setShowLocked] = useState<boolean>(false);
  const [showStats, setShowStats] = useState<boolean>(true);
  const [showTiers, setShowTiers] = useState<boolean>(true);
  const [previewTierOverride, setPreviewTierOverride] = useState<BadgeTier | null>(null);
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

  const previewMaxBadges = showAllBadges ? undefined : 12;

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

  const stageBadges = useMemo(() => {
    if (!previewTierOverride) return selectedBadges;
    return selectedBadges.map((badge) =>
      badge.unlocked ? { ...badge, tier: previewTierOverride } : badge
    );
  }, [selectedBadges, previewTierOverride]);

  const renderedSvg = useMemo(
    () =>
      generateSVG(stageBadges, theme, colorMode, customTheme, {
        ...DEFAULT_GRID_CONFIG,
        columns,
        showStats,
        showTiers: showTiers || previewTierOverride !== null,
        scale: 1,
      }),
    [stageBadges, theme, colorMode, customTheme, columns, showStats, showTiers, previewTierOverride]
  );

  const previewModeKey =
    colorMode === 'light' || (colorMode === 'auto' && canvasBackdrop === 'light')
      ? 'light'
      : 'dark';

  const materialSwatches = useMemo(() => {
    const map: Record<BadgeTier, string> = {
      base: renderMaterialSwatchSvg('base', previewModeKey),
      bronze: renderMaterialSwatchSvg('bronze', previewModeKey),
      silver: renderMaterialSwatchSvg('silver', previewModeKey),
      gold: renderMaterialSwatchSvg('gold', previewModeKey),
      obsidian: renderMaterialSwatchSvg('obsidian', previewModeKey),
    };
    return map;
  }, [previewModeKey]);

  const darkMaterialSwatches = useMemo<Record<BadgeTier, string>>(
    () => ({
      base: renderMaterialSwatchSvg('base', 'dark'),
      bronze: renderMaterialSwatchSvg('bronze', 'dark'),
      silver: renderMaterialSwatchSvg('silver', 'dark'),
      gold: renderMaterialSwatchSvg('gold', 'dark'),
      obsidian: renderMaterialSwatchSvg('obsidian', 'dark'),
    }),
    []
  );

  const activeMaterialSpec = useMemo(() => {
    if (!previewTierOverride) return null;
    return TIER_STYLES.find((t) => t.key === previewTierOverride) ?? null;
  }, [previewTierOverride]);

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

  const evaluationsById = useMemo(
    () => new Map(allEvaluations.map((evaluation) => [evaluation.id, evaluation])),
    [allEvaluations]
  );

  const badgeGuideThumbnails = useMemo(() => {
    const map: Record<string, string> = {};
    for (const entry of BADGE_GUIDE_ENTRIES) {
      const overrideTier = guideTierOverrides[entry.id];
      const liveEval = dataSource !== 'demo' ? evaluationsById.get(entry.id) : undefined;
      const input = overrideTier
        ? {
            id: entry.id,
            category: entry.category,
            unlocked: true,
            tier: overrideTier,
            statLabel: '',
            progress: { current: 1, target: 1 },
            score: 1,
          }
        : liveEval && liveEval.unlocked
          ? liveEval
          : entry.id;
      map[entry.id] = generateSVG([input], theme, previewModeKey, customTheme, {
        ...DEFAULT_GRID_CONFIG,
        columns: 1,
        showStats: false,
        showTiers: Boolean(overrideTier || (liveEval && liveEval.unlocked && showTiers)),
        scale: 1,
      });
    }
    return map;
  }, [theme, previewModeKey, customTheme, dataSource, evaluationsById, showTiers, guideTierOverrides]);

  const visibleGuideEntries = useMemo(() => {
    let entries = BADGE_GUIDE_ENTRIES;
    if (guideCategory === 'rest') {
      entries = entries.filter((entry) => badgeRegistry[entry.id]?.dataSource === 'rest');
    } else if (guideCategory === 'graphql-only') {
      entries = entries.filter((entry) => badgeRegistry[entry.id]?.dataSource === 'graphql-only');
    } else if (guideCategory !== 'all') {
      entries = entries.filter((entry) => entry.category === guideCategory);
    }

    const q = guideQuery.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((entry) => {
      const meta = badgeRegistry[entry.id];
      return (
        entry.id.toLowerCase().includes(q) ||
        (meta?.title.toLowerCase().includes(q) ?? false) ||
        entry.rule.toLowerCase().includes(q) ||
        BADGE_CATEGORY_LABELS[entry.category].toLowerCase().includes(q)
      );
    });
  }, [guideCategory, guideQuery]);

  const effectivePalette = useMemo(() => {
    const themeDef = themeRegistry[theme] ?? themeRegistry.clay!;
    const base = themeDef.palettes[previewModeKey];
    return {
      bg: customTheme.bgColor ?? base.bg,
      text: customTheme.textColor ?? base.text,
      accent: customTheme.accentColor ?? base.accent,
    };
  }, [theme, previewModeKey, customTheme]);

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
      showStats,
      showTiers,
      outputMode,
      maxBadges: null,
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
      showStats,
      showTiers,
      outputMode,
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
      if (!inMemoryToken && appStatus.configured) {
        const previewRes = await fetch(
          `/api/github/preview?username=${encodeURIComponent(targetUser)}`,
          { credentials: 'same-origin' }
        ).catch(() => null);

        if (previewRes?.ok) {
          const previewData = (await previewRes.json()) as {
            profile?: DeveloperProfile;
            source?: 'graphql';
          };
          if (previewData.profile) {
            setProfile(previewData.profile);
            setInstallUsername(previewData.profile.username);
            setDataSource('graphql');
            setLimitedNote(null);
            toast(`Loaded full badges for @${previewData.profile.username}`);
            return;
          }
        }
      }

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

  const handleFetchUser = async (event?: React.FormEvent) => {
    event?.preventDefault();
    await fetchUserByHandle(usernameInput);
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
      { ...DEFAULT_GRID_CONFIG, columns, showStats, showTiers }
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
    setColumns(6);
    setSortBy('tier');
    setOutputMode('grid');
    setPlacement('top');
    setShowLocked(false);
    setShowStats(true);
    setShowTiers(true);
    setPreviewTierOverride(null);
    setInjectReadme(true);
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
      const errorMessages: Record<string, string> = {
        access_denied: 'GitHub authorization was cancelled. Click Add to GitHub anytime to try again.',
        installation_not_found:
          'GitHub App installation was not found for your account. Select your profile repository and try again.',
        sync_failed:
          'Connected to GitHub, but could not write to your profile repository yet. Click Update my README to retry.',
        missing_oauth_code:
          'GitHub did not return an authorization code. Try installing again or use the GitHub Action tab.',
        not_configured: 'GitHub App is not configured on this deployment. Use the GitHub Action tab instead.',
      };
      setAppBanner({
        tone: 'error',
        text:
          errorMessages[errorParam] ??
          'Could not complete GitHub App connection. Try again or use the GitHub Action tab.',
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
            if (
              saved.colorMode === 'dark' ||
              saved.colorMode === 'light' ||
              saved.colorMode === 'auto'
            ) {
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
            if (typeof saved.showStats === 'boolean') setShowStats(saved.showStats);
            if (typeof saved.showTiers === 'boolean') setShowTiers(saved.showTiers);
            if (saved.outputMode === 'grid' || saved.outputMode === 'individual') {
              setOutputMode(saved.outputMode);
            }
            if (Array.isArray(saved.excludeBadges)) setExcludedBadges(saved.excludeBadges);
            if (saved.customTheme?.bgColor) setCustomBg(saved.customTheme.bgColor);
            if (saved.customTheme?.textColor) setCustomText(saved.customTheme.textColor);
            if (saved.customTheme?.accentColor) setCustomAccent(saved.customTheme.accentColor);
          }

          fetch(`/api/github/preview?username=${encodeURIComponent(data.login)}`, {
            credentials: 'same-origin',
          })
            .then((previewRes) => (previewRes.ok ? previewRes.json() : null))
            .then((previewData: { profile?: DeveloperProfile } | null) => {
              if (!cancelled && previewData?.profile) {
                setProfile(previewData.profile);
                setDataSource('graphql');
                setLimitedNote(null);
              }
            })
            .catch(() => {});
        }
      })
      .catch(() => {});

    fetch('https://api.github.com/repos/kbtale/cool-readme-badges')
      .then((res) => (res.ok ? res.json() : null))
      .then((repoData: { stargazers_count?: number } | null) => {
        if (!cancelled && typeof repoData?.stargazers_count === 'number') {
          setRepoStars(repoData.stargazers_count);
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
      showStats: String(showStats),
      showTiers: String(showTiers),
    });
    if (excludedBadges.length > 0) params.set('exclude', excludedBadges.join(','));
    if (customTheme.bgColor) params.set('bgColor', customTheme.bgColor);
    if (customTheme.textColor) params.set('textColor', customTheme.textColor);
    if (customTheme.accentColor) params.set('accentColor', customTheme.accentColor);
    return `/api/github/install?${params.toString()}`;
  }, [
    theme,
    colorMode,
    placement,
    columns,
    sortBy,
    outputMode,
    showLocked,
    showStats,
    showTiers,
    excludedBadges,
    customTheme,
  ]);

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
          showStats,
          showTiers,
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
        linkHref: appStatus.login
          ? `https://github.com/${encodeURIComponent(appStatus.login)}`
          : payload.repoUrl,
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
    await fetch('/api/github/logout', { method: 'POST', credentials: 'same-origin' }).catch(
      () => {}
    );
    setAppStatus((prev) => ({
      configured: prev.configured,
      appSlug: prev.appSlug,
      connected: false,
    }));
    setAppBanner(null);
    toast('Signed out');
  };

  const earnedPercent = Math.max(
    5,
    Math.min(100, Math.round((unlockedTotal / TOTAL_BADGE_COUNT) * 100))
  );
  const previewHeaderLabel =
    dataSource === 'demo' ? 'username/README.md' : `${profile.username}/README.md`;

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
          <a
            href="#"
            className="flex shrink-0 items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e7c66]"
          >
            <img
              src="./favicon.svg"
              alt=""
              width={32}
              height={32}
              className="h-8 w-8 shrink-0 rounded-lg shadow-xs"
            />
            <span className="whitespace-nowrap text-[15px] font-bold tracking-[-0.025em] text-[#111110]">
              Cool Readme Badges
            </span>
          </a>

          <nav className="flex shrink-0 items-center gap-2 sm:gap-3" aria-label="Primary">
            <a
              href="#badge-guide"
              className="pressable hidden h-9 items-center whitespace-nowrap rounded-lg px-2.5 text-xs font-medium text-[#454440] hover:bg-[#eceae3] hover:text-[#111110] sm:inline-flex sm:text-[13px]"
            >
              All 30 badges
            </a>

            <a
              href="https://github.com/kbtale/cool-readme-badges"
              target="_blank"
              rel="noreferrer"
              className="cta-secondary group hidden h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold sm:inline-flex sm:text-[13px]"
            >
              <Star
                className="h-3.5 w-3.5 text-[#b8820c] transition-colors duration-150 group-hover:fill-[#f59e0b] group-hover:text-[#b8820c]"
                aria-hidden="true"
              />
              <span>Star on GitHub</span>
              {repoStars !== null && repoStars > 0 && (
                <span className="ml-0.5 border-l border-[#e4e2dc] pl-2 font-mono text-[11px] font-semibold text-[#5c5b57] tabular-nums">
                  {repoStars >= 1000 ? `${(repoStars / 1000).toFixed(1)}k` : repoStars}
                </span>
              )}
            </a>

            {appStatus.connected && appStatus.login ? (
              <Button
                onClick={() => setInstallDialogOpen(true)}
                className="pressable inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-[#0e7c66] bg-[#e7f5f1] px-3.5 text-xs font-semibold text-[#065f46] hover:bg-[#d6efe7] sm:text-[13px]"
              >
                <GithubMark className="h-4 w-4 text-[#0e7c66]" />
                @{appStatus.login}
              </Button>
            ) : (
              <Button
                onClick={() => setInstallDialogOpen(true)}
                className="cta-primary inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e7c66] sm:px-4 sm:text-[13px]"
              >
                <GithubMark className="h-4 w-4" />
                Add to GitHub
              </Button>
            )}
          </nav>
        </div>
      </header>

      <main id="studio-top" className="mx-auto max-w-7xl px-4 pt-8 pb-20 sm:px-6 lg:px-8 lg:pt-12">
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,4.5fr)_minmax(0,7.5fr)] lg:items-start lg:gap-12">
          <div className="hero-enter min-w-0 lg:pt-4">
            <h1 className="text-4xl font-extrabold tracking-[-0.04em] text-[#111110] sm:text-[50px] sm:leading-[1.06]">
              Your GitHub activity, made{' '}
              <span className="text-[#0e7c66]">badge-worthy.</span>
            </h1>

            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#5c5b57]">
              {appStatus.configured
                ? 'Turn your real GitHub activity into personalized SVG achievement badges for your profile README. Install through the GitHub App, no YAML required, and refresh daily.'
                : 'Turn your real GitHub activity into personalized SVG achievement badges for your profile README. Install automatically and keep them refreshed daily.'}
            </p>

            <form
              onSubmit={handleFetchUser}
              className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:items-center"
            >
              <div className="flex h-12 w-full items-center gap-2.5 rounded-xl border border-[#dcdad2] bg-white px-3.5 shadow-[0_2px_8px_rgba(17,17,16,0.03)] transition-[border-color,box-shadow] duration-150 focus-within:border-[#0e7c66] focus-within:ring-2 focus-within:ring-[#0e7c66]/15 sm:flex-1">
                <GithubMark className="h-4.5 w-4.5 shrink-0 text-[#111110]" />
                <Input
                  aria-label="GitHub username"
                  value={usernameInput}
                  onChange={(e) => {
                    setUsernameInput(e.target.value);
                    setInstallUsername(e.target.value);
                    setHasProfileRepo(null);
                  }}
                  placeholder="@your-github-username"
                  className="h-full min-w-0 flex-1 bg-transparent text-sm text-[#111110] placeholder:text-[#8c8a82] focus:outline-none"
                />
              </div>
              <Button
                type="submit"
                disabled={isLoading}
                className="cta-primary group inline-flex h-12 min-w-[126px] shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e7c66] disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Loading
                  </>
                ) : (
                  <>
                    Preview
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-3 min-h-[26px]">
              {fetchError ? (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-800"
                >
                  {fetchError}
                </p>
              ) : (
                <div className="flex flex-wrap items-center gap-1.5 text-xs leading-6 text-[#6e6c65]">
                  {dataSource === 'demo' ? (
                    <>
                      <span>Try a live profile:</span>
                      {QUICK_SAMPLE_USERS.map((handle) => (
                        <button
                          key={handle}
                          type="button"
                          disabled={isLoading}
                          onClick={() => void fetchUserByHandle(handle)}
                          className="pressable rounded-md border border-[#e4e2dc] bg-white px-2 py-0.5 font-mono text-[11px] font-medium text-[#454440] hover:border-[#0e7c66]/50 hover:text-[#065f46] disabled:opacity-50"
                        >
                          @{handle}
                        </button>
                      ))}
                    </>
                  ) : (
                    <span>
                      Showing live achievements for{' '}
                      <strong className="font-mono text-[#111110]">@{profile.username}</strong>.
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="hero-enter-delay-1 mt-6 rounded-2xl border border-[#e4e2dc] bg-white/90 p-4 shadow-[0_1px_2px_rgba(17,17,16,0.03),0_12px_28px_-14px_rgba(17,17,16,0.08)]">
              <div className="flex h-6 items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#5c5b57]">
                  Material Finishes
                </span>
                {previewTierOverride ? (
                  <button
                    type="button"
                    onClick={() => setPreviewTierOverride(null)}
                    className="pressable inline-flex h-6 items-center rounded-md bg-[#e7f5f1] px-2 text-[11px] font-semibold text-[#065f46] hover:bg-[#d6efe7]"
                  >
                    Reset to live ranks
                  </button>
                ) : (
                  <span className="inline-flex h-6 items-center text-[11px] text-[#7b7971]">
                    Click a finish to inspect
                  </span>
                )}
              </div>

              <div className="mt-3 grid grid-cols-5 gap-1.5 sm:gap-2">
                {TIER_STYLES.map((tierStyle) => {
                  const isSelected = previewTierOverride === tierStyle.key;
                  return (
                    <button
                      key={tierStyle.key}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() =>
                        setPreviewTierOverride((prev) =>
                          prev === tierStyle.key ? null : tierStyle.key
                        )
                      }
                      className={`material-specimen pressable flex flex-col items-center rounded-xl border p-1.5 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e7c66] ${
                        isSelected
                          ? 'border-[#0e7c66] bg-[#f8fdfb] ring-1 ring-[#0e7c66]'
                          : 'border-[#eceae3] bg-[#faf9f6] hover:border-[#d6d3cb] hover:bg-white'
                      }`}
                    >
                      <span
                        className="swatch-svg block aspect-square w-full max-w-[46px] overflow-hidden rounded-[9px]"
                        dangerouslySetInnerHTML={{ __html: materialSwatches[tierStyle.key] }}
                      />
                      <span className="mt-1.5 text-[10px] font-semibold tracking-tight text-[#111110]">
                        {tierStyle.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex min-h-[36px] items-center">
                <p className="text-[11px] leading-[17px] text-[#5c5b57]">
                  {activeMaterialSpec ? (
                    <span>
                      <strong className="font-semibold text-[#111110]">
                        {activeMaterialSpec.label}:
                      </strong>{' '}
                      {activeMaterialSpec.finish}
                    </span>
                  ) : (
                    'Badges unlock in clean Base and forge into metallic and volcanic finishes as your stats climb.'
                  )}
                </p>
              </div>
            </div>

            {appBanner && (
              <div
                role="status"
                className={`mt-5 flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-xs font-medium ${
                  appBanner.tone === 'success'
                    ? 'border-[#0e7c66]/30 bg-[#e7f5f1] text-[#065f46]'
                    : appBanner.tone === 'warning'
                      ? 'border-amber-200 bg-amber-50 text-amber-950'
                      : 'border-red-200 bg-red-50 text-red-900'
                }`}
              >
                <div className="min-w-0 flex-1 space-y-2">
                  <p className="leading-relaxed">{appBanner.text}</p>
                  <div className="flex flex-wrap items-center gap-2.5">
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
                    {appBanner.tone === 'success' && (
                      <a
                        href="https://github.com/kbtale/cool-readme-badges"
                        target="_blank"
                        rel="noreferrer"
                        className="pressable inline-flex items-center gap-1.5 rounded-lg border border-[#0e7c66]/30 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#111110] shadow-xs hover:border-[#b8820c]/55 hover:bg-[#fffdf5]"
                      >
                        <Star
                          className="h-3 w-3 fill-[#f59e0b] text-[#b8820c]"
                          aria-hidden="true"
                        />
                        Star on GitHub
                      </a>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAppBanner(null)}
                  aria-label="Dismiss status message"
                  className="shrink-0 rounded-md p-1 opacity-70 transition-opacity hover:opacity-100"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          <div className="hero-enter-delay-1 min-w-0 space-y-4">
            <div className="overflow-hidden rounded-2xl border border-[#dfddd6] bg-white shadow-[0_1px_2px_rgba(17,17,16,0.04),0_20px_48px_-16px_rgba(17,17,16,0.1)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eceae3] bg-[#faf9f6] px-4 py-3 sm:px-5">
                <div className="flex items-center gap-2.5">
                  <GithubMark className="h-4.5 w-4.5 text-[#111110]" />
                  <span className="font-mono text-xs font-semibold text-[#111110] sm:text-[13px]">
                    {previewHeaderLabel}
                  </span>
                  <span className="hidden rounded-md border border-[#e4e2dc] bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#6e6c65] sm:inline-block">
                    badges.svg
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-[11px] font-semibold text-[#5c5b57] tabular-nums">
                    {unlockedTotal}/{TOTAL_BADGE_COUNT} earned
                  </span>
                  <div
                    className="h-1.5 w-20 overflow-hidden rounded-full bg-[#e6e3da]"
                    aria-hidden="true"
                  >
                    <div
                      className="h-full rounded-full bg-[#0e7c66] transition-all duration-300"
                      style={{ width: `${earnedPercent}%` }}
                    />
                  </div>
                </div>
              </div>

              {limitedNote && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200/80 bg-amber-50/70 px-5 py-2.5 text-xs text-amber-950">
                  <span>{limitedNote}</span>
                  {appStatus.configured && !appStatus.connected && (
                    <button
                      type="button"
                      onClick={() => setInstallDialogOpen(true)}
                      className="shrink-0 font-semibold text-[#0e7c66] underline underline-offset-2 hover:text-[#0b6654]"
                    >
                      Unlock 30/30 with GitHub App
                    </button>
                  )}
                </div>
              )}

              {dataSource === 'graphql' && !limitedNote && (
                <div className="flex items-center gap-2 border-b border-[#0e7c66]/20 bg-[#e7f5f1]/70 px-5 py-2 text-xs font-medium text-[#065f46]">
                  <Check className="h-3.5 w-3.5 text-[#0e7c66]" aria-hidden="true" />
                  <span>Full 365-day preview active across all 30 badges.</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#eceae3] bg-white px-4 py-3 sm:px-5">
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
                >
                  <SegmentedControlIndicator />
                  <SegmentedControlItem
                    value="dark"
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-[#5c5b57] transition-colors duration-150 hover:text-[#111110] data-checked:text-[#065f46]"
                  >
                    <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                    Dark
                  </SegmentedControlItem>
                  <SegmentedControlItem
                    value="light"
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-[#5c5b57] transition-colors duration-150 hover:text-[#111110] data-checked:text-[#065f46]"
                  >
                    <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                    Light
                  </SegmentedControlItem>
                  <SegmentedControlItem
                    value="auto"
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-[#5c5b57] transition-colors duration-150 hover:text-[#111110] data-checked:text-[#065f46]"
                  >
                    <Contrast className="h-3.5 w-3.5" aria-hidden="true" />
                    Auto
                  </SegmentedControlItem>
                </SegmentedControl>

                <div className="flex items-center gap-2">
                  {previewTierOverride && (
                    <button
                      type="button"
                      onClick={() => setPreviewTierOverride(null)}
                      className="pressable inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#0e7c66]/35 bg-[#e7f5f1] px-2.5 text-[11px] font-semibold text-[#065f46] hover:bg-[#d6efe7]"
                    >
                      <span>{TIER_STYLES.find((t) => t.key === previewTierOverride)?.label} finish</span>
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  )}

                  <SegmentedControl
                    aria-label="Preview badge count"
                    value={showAllBadges ? 'all' : 'top8'}
                    onValueChange={(next) => {
                      if (next === 'all') setShowAllBadges(true);
                      if (next === 'top8') setShowAllBadges(false);
                    }}
                  >
                    <SegmentedControlIndicator />
                    <SegmentedControlItem
                      value="top8"
                      className="inline-flex h-8 cursor-pointer items-center rounded-lg px-3 text-xs font-semibold text-[#5c5b57] transition-colors duration-150 hover:text-[#111110] data-checked:text-[#065f46]"
                    >
                      Top 12
                    </SegmentedControlItem>
                    <SegmentedControlItem
                      value="all"
                      className="inline-flex h-8 cursor-pointer items-center rounded-lg px-3 text-xs font-semibold text-[#5c5b57] transition-colors duration-150 hover:text-[#111110] data-checked:text-[#065f46]"
                    >
                      All earned
                    </SegmentedControlItem>
                  </SegmentedControl>
                </div>
              </div>

              <div
                className={`flex min-h-[340px] flex-col items-center justify-center px-4 py-7 transition-colors duration-200 sm:min-h-[388px] sm:px-7 sm:py-8 ${
                  canvasBackdrop === 'dark' ? 'studio-dot-dark' : 'studio-dot-light'
                }`}
              >
                <div
                  className="studio-svg-stage w-full min-w-0 [&>svg]:mx-auto [&>svg]:h-auto [&>svg]:max-w-full"
                  dangerouslySetInnerHTML={{ __html: renderedSvg }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#eceae3] bg-[#faf9f6] px-4 py-3.5 sm:px-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Drawer side="right">
                    <DrawerTrigger className="cta-secondary inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold">
                      <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                      Customize
                    </DrawerTrigger>
                    <DrawerBackdrop />
                    <DrawerContent>
                      <div className="flex items-start justify-between gap-4 border-b border-[#eceae3] px-6 py-5">
                        <div>
                          <DrawerTitle className="text-xl font-bold tracking-[-0.025em] text-[#111110]">
                            Customize badges
                          </DrawerTitle>
                          <DrawerDescription className="mt-1 text-xs text-[#5c5b57]">
                            Fine-tune layout, tiers, custom colors, curation, and optional token.
                          </DrawerDescription>
                        </div>
                        <DrawerClose
                          aria-label="Close customize panel"
                          className="pressable flex h-8 w-8 items-center justify-center rounded-lg border border-[#e4e2dc] bg-white text-[#5c5b57] hover:bg-[#f7f6f2] hover:text-[#111110]"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </DrawerClose>
                      </div>

                      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5">
                        <div className="space-y-2">
                          <span className="block text-xs font-semibold text-[#111110]">
                            Grid columns
                          </span>
                          <SegmentedControl
                            aria-label="Grid columns"
                            value={String(columns)}
                            onValueChange={(next) => {
                              if (next) setColumns(Number(next));
                            }}
                            className="w-full"
                          >
                            <SegmentedControlIndicator />
                            {['2', '3', '4', '5', '6', '8'].map((col) => (
                              <SegmentedControlItem
                                key={col}
                                value={col}
                                className="flex h-9 flex-1 cursor-pointer items-center justify-center rounded-lg text-xs font-semibold text-[#5c5b57] tabular-nums transition-colors duration-150 hover:text-[#111110] data-checked:text-[#065f46]"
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
                              if (
                                next === 'top' ||
                                next === 'after-heading' ||
                                next === 'bottom'
                              ) {
                                setPlacement(next);
                              }
                            }}
                            className="w-full"
                          >
                            <SegmentedControlIndicator />
                            {PLACEMENT_OPTIONS.map((option) => (
                              <SegmentedControlItem
                                key={option.value}
                                value={option.value}
                                className="flex h-9 flex-1 cursor-pointer items-center justify-center rounded-lg text-xs font-semibold text-[#5c5b57] transition-colors duration-150 hover:text-[#111110] data-checked:text-[#065f46]"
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
                            className="w-full"
                          >
                            <SegmentedControlIndicator />
                            <SegmentedControlItem
                              value="grid"
                              className="flex h-9 flex-1 cursor-pointer items-center justify-center rounded-lg text-xs font-semibold text-[#5c5b57] transition-colors duration-150 hover:text-[#111110] data-checked:text-[#065f46]"
                            >
                              Single Grid SVG
                            </SegmentedControlItem>
                            <SegmentedControlItem
                              value="individual"
                              className="flex h-9 flex-1 cursor-pointer items-center justify-center rounded-lg text-xs font-semibold text-[#5c5b57] transition-colors duration-150 hover:text-[#111110] data-checked:text-[#065f46]"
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
                            <SelectTrigger className="flex h-10 w-full items-center justify-between rounded-xl border border-[#dcdad2] bg-white px-3.5 text-xs font-medium text-[#111110] hover:border-[#b8b5ab]">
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

                        <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
                          <label className="flex cursor-pointer items-start gap-3">
                            <Switch checked={showStats} onCheckedChange={setShowStats}>
                              <SwitchThumb />
                            </Switch>
                            <div>
                              <div className="text-xs font-semibold text-[#111110]">
                                Show key metrics
                              </div>
                              <div className="mt-0.5 text-[11px] leading-snug text-[#6e6c65]">
                                Display live stat captions below each badge card.
                              </div>
                            </div>
                          </label>

                          <label className="flex cursor-pointer items-start gap-3">
                            <Switch checked={showTiers} onCheckedChange={setShowTiers}>
                              <SwitchThumb />
                            </Switch>
                            <div>
                              <div className="text-xs font-semibold text-[#111110]">
                                Tier materials
                              </div>
                              <div className="mt-0.5 text-[11px] leading-snug text-[#6e6c65]">
                                Upgrade card backgrounds from clean Base to Bronze, Silver, Gold, and Obsidian volcanic glass.
                              </div>
                            </div>
                          </label>

                          <label className="flex cursor-pointer items-start gap-3">
                            <Switch checked={showLocked} onCheckedChange={setShowLocked}>
                              <SwitchThumb />
                            </Switch>
                            <div>
                              <div className="text-xs font-semibold text-[#111110]">
                                Show locked badges
                              </div>
                              <div className="mt-0.5 text-[11px] leading-snug text-[#6e6c65]">
                                Display unearned badges with subtle progress bars.
                              </div>
                            </div>
                          </label>

                          <label className="flex cursor-pointer items-start gap-3">
                            <Switch checked={injectReadme} onCheckedChange={setInjectReadme}>
                              <SwitchThumb />
                            </Switch>
                            <div>
                              <div className="text-xs font-semibold text-[#111110]">
                                Auto-inject README markers
                              </div>
                              <div className="mt-0.5 text-[11px] leading-snug text-[#6e6c65]">
                                Automatically add HTML comments for clean placement.
                              </div>
                            </div>
                          </label>
                        </div>

                        <div className="space-y-3 border-t border-[#eceae3] pt-5">
                          <span className="block text-xs font-semibold text-[#111110]">
                            Custom colors
                          </span>

                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                            <div className="space-y-1.5">
                              <label
                                htmlFor="custom-bg-hex"
                                className="block text-[11px] font-medium text-[#5c5b57]"
                              >
                                Background
                              </label>
                              <div className="flex h-10 items-center gap-2 rounded-xl border border-[#dcdad2] bg-white px-2.5 focus-within:border-[#0e7c66]">
                                <input
                                  type="color"
                                  aria-label="Pick background color"
                                  value={
                                    isValidHexColor(customBg)
                                      ? customBg.trim()
                                      : effectivePalette.bg
                                  }
                                  onChange={(e) => setCustomBg(e.target.value)}
                                  className="h-6 w-6 shrink-0 cursor-pointer rounded-md border border-[#e4e2dc] bg-transparent p-0"
                                />
                                <input
                                  id="custom-bg-hex"
                                  value={customBg}
                                  onChange={(e) => setCustomBg(e.target.value)}
                                  placeholder={effectivePalette.bg}
                                  className="w-full min-w-0 bg-transparent font-mono text-xs text-[#111110] placeholder:text-[#8c8a82] focus:outline-none"
                                />
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <label
                                htmlFor="custom-text-hex"
                                className="block text-[11px] font-medium text-[#5c5b57]"
                              >
                                Text
                              </label>
                              <div className="flex h-10 items-center gap-2 rounded-xl border border-[#dcdad2] bg-white px-2.5 focus-within:border-[#0e7c66]">
                                <input
                                  type="color"
                                  aria-label="Pick text color"
                                  value={
                                    isValidHexColor(customText)
                                      ? customText.trim()
                                      : effectivePalette.text
                                  }
                                  onChange={(e) => setCustomText(e.target.value)}
                                  className="h-6 w-6 shrink-0 cursor-pointer rounded-md border border-[#e4e2dc] bg-transparent p-0"
                                />
                                <input
                                  id="custom-text-hex"
                                  value={customText}
                                  onChange={(e) => setCustomText(e.target.value)}
                                  placeholder={effectivePalette.text}
                                  className="w-full min-w-0 bg-transparent font-mono text-xs text-[#111110] placeholder:text-[#8c8a82] focus:outline-none"
                                />
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <label
                                htmlFor="custom-accent-hex"
                                className="block text-[11px] font-medium text-[#5c5b57]"
                              >
                                Accent
                              </label>
                              <div className="flex h-10 items-center gap-2 rounded-xl border border-[#dcdad2] bg-white px-2.5 focus-within:border-[#0e7c66]">
                                <input
                                  type="color"
                                  aria-label="Pick accent color"
                                  value={
                                    isValidHexColor(customAccent)
                                      ? customAccent.trim()
                                      : effectivePalette.accent
                                  }
                                  onChange={(e) => setCustomAccent(e.target.value)}
                                  className="h-6 w-6 shrink-0 cursor-pointer rounded-md border border-[#e4e2dc] bg-transparent p-0"
                                />
                                <input
                                  id="custom-accent-hex"
                                  value={customAccent}
                                  onChange={(e) => setCustomAccent(e.target.value)}
                                  placeholder={effectivePalette.accent}
                                  className="w-full min-w-0 bg-transparent font-mono text-xs text-[#111110] placeholder:text-[#8c8a82] focus:outline-none"
                                />
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5 rounded-xl bg-[#e7f5f1] px-3.5 py-2.5 text-xs text-[#065f46]">
                            <Contrast className="h-4 w-4 shrink-0 text-[#0e7c66]" aria-hidden="true" />
                            <span className="font-medium tabular-nums">
                              Contrast ratio: {contrastRatio !== null ? `${contrastRatio.toFixed(2)}:1` : 'N/A'}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                  contrastRating === 'AAA'
                                    ? 'bg-[#0e7c66] text-white'
                                    : 'bg-[#d0ebe2] text-[#065f46]/70'
                                }`}
                              >
                                AAA
                              </span>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                  contrastRating === 'AA' || contrastRating === 'AAA'
                                    ? 'bg-[#0e7c66] text-white'
                                    : 'bg-amber-200 text-amber-950'
                                }`}
                              >
                                {contrastRating === 'Low' ? 'Low' : 'AA'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2.5 border-t border-[#eceae3] pt-5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#111110]">
                              Badge visibility
                            </span>
                            {excludedBadges.length > 0 && (
                              <button
                                type="button"
                                onClick={() => setExcludedBadges([])}
                                className="text-[11px] font-semibold text-[#0e7c66] hover:underline"
                              >
                                Show all {TOTAL_BADGE_COUNT}
                              </button>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-3">
                            {ALL_BADGE_IDS.map((badgeId) => {
                              const meta = badgeRegistry[badgeId];
                              const isVisible = !excludedBadges.includes(badgeId);
                              const isGraphqlOnly = meta?.dataSource === 'graphql-only';
                              return (
                                <button
                                  key={badgeId}
                                  type="button"
                                  title={meta?.dataSourceNote}
                                  onClick={() => toggleBadgeVisibility(badgeId)}
                                  aria-pressed={isVisible}
                                  className="flex items-center gap-2 rounded-lg py-1 text-left text-xs text-[#2a2a28] hover:text-[#111110]"
                                >
                                  <span
                                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                                      isVisible
                                        ? 'border-[#0e7c66] bg-[#0e7c66] text-white'
                                        : 'border-[#c8c5bc] bg-white'
                                    }`}
                                    aria-hidden="true"
                                  >
                                    {isVisible && <Check className="h-3 w-3 stroke-[2.5]" />}
                                  </span>
                                  <span className="truncate">{meta?.title ?? badgeId}</span>
                                  {isGraphqlOnly && (
                                    <span className="shrink-0 rounded bg-amber-100 px-1 py-0.5 text-[9px] font-bold text-amber-900">
                                      App
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="space-y-2 border-t border-[#eceae3] pt-5">
                          <label
                            htmlFor="optional-github-pat"
                            className="block text-xs font-semibold text-[#111110]"
                          >
                            GitHub token (optional)
                          </label>
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                            <div className="flex h-10 flex-1 items-center gap-2 rounded-xl border border-[#dcdad2] bg-white px-3 focus-within:border-[#0e7c66]">
                              <KeyRound
                                className="h-3.5 w-3.5 shrink-0 text-[#8c8a82]"
                                aria-hidden="true"
                              />
                              <input
                                id="optional-github-pat"
                                type="password"
                                value={tokenInput}
                                onChange={(e) => {
                                  setTokenInput(e.target.value);
                                  setInMemoryToken(e.target.value.trim());
                                }}
                                placeholder="ghp_..."
                                autoComplete="off"
                                className="w-full min-w-0 bg-transparent font-mono text-xs text-[#111110] placeholder:text-[#8c8a82] focus:outline-none"
                              />
                              {tokenInput && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setTokenInput('');
                                    setInMemoryToken('');
                                  }}
                                  aria-label="Clear token"
                                  className="text-[#8c8a82] hover:text-[#111110]"
                                >
                                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              )}
                            </div>
                            <span className="text-[11px] leading-snug text-[#6e6c65] sm:max-w-[180px]">
                              Unlocks full 365-day preview stats without signing in (in-memory only, never saved).
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="border-t border-[#eceae3] bg-[#faf9f6] px-6 py-4">
                        <Button
                          onClick={handleResetCustomizations}
                          className="pressable flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#dcdad2] bg-white text-xs font-semibold text-[#111110] hover:bg-[#f2f1ec]"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          Reset to defaults
                        </Button>
                      </div>
                    </DrawerContent>
                  </Drawer>

                  <Button
                    onClick={handleDownloadSvg}
                    className="cta-secondary inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Download SVG
                  </Button>

                  {appStatus.connected && (
                    <Button
                      onClick={handleAppSync}
                      disabled={isSyncingApp}
                      className="pressable inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#0e7c66] bg-[#e7f5f1] px-3.5 text-xs font-semibold text-[#065f46] hover:bg-[#d6efe7] disabled:opacity-60"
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
                </div>

                <Dialog open={installDialogOpen} onOpenChange={setInstallDialogOpen}>
                  <DialogTrigger
                    className={`inline-flex h-9 items-center gap-2 rounded-xl px-4 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e7c66] ${
                      appStatus.connected ? 'cta-secondary' : 'cta-primary'
                    }`}
                  >
                    <GithubMark className="h-4 w-4" />
                    {appStatus.connected ? 'Manage App' : 'Add to my GitHub Repo'}
                  </DialogTrigger>
                  <DialogBackdrop />
                  <DialogContent>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <DialogTitle className="text-2xl font-extrabold tracking-[-0.03em] text-[#111110]">
                          {appStatus.connected
                            ? `Manage @${appStatus.login}/${appStatus.login}`
                            : appStatus.configured
                              ? 'Install with GitHub App'
                              : 'Add to your GitHub profile'}
                        </DialogTitle>
                        <DialogDescription className="mt-1 text-sm text-[#5c5b57]">
                          {appStatus.connected
                            ? 'Update your theme or README position anytime, or cleanly remove badges.'
                            : appStatus.configured
                              ? 'Connect your profile repo once. No workflow files needed, refreshed daily.'
                              : 'Generate your SVG badges automatically and refresh them daily.'}
                        </DialogDescription>
                      </div>
                      <DialogClose
                        aria-label="Close install dialog"
                        className="pressable flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#e4e2dc] bg-white text-[#5c5b57] hover:bg-[#f7f6f2] hover:text-[#111110]"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </DialogClose>
                    </div>

                    <Tabs
                      key={appStatus.configured ? 'app-enabled' : 'action-only'}
                      defaultValue={appStatus.configured ? 'app' : 'github'}
                      className="mt-6"
                    >
                      <TabsList aria-label="Install method">
                        {appStatus.configured && (
                          <TabsTab
                            value="app"
                            className="pressable flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#e4e2dc] bg-white px-3 text-xs font-semibold text-[#111110] hover:bg-[#f7f6f2] data-selected:border-[#0e7c66] data-selected:bg-[#e7f5f1] data-selected:text-[#065f46]"
                          >
                            <GithubMark className="h-4 w-4" />
                            GitHub App
                          </TabsTab>
                        )}
                        <TabsTab
                          value="github"
                          className="pressable flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#e4e2dc] bg-white px-3 text-xs font-semibold text-[#111110] hover:bg-[#f7f6f2] data-selected:border-[#0e7c66] data-selected:bg-[#e7f5f1] data-selected:text-[#065f46]"
                        >
                          <Settings className="h-4 w-4" aria-hidden="true" />
                          GitHub Action
                        </TabsTab>
                        <TabsTab
                          value="cli"
                          className="pressable flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#e4e2dc] bg-white px-3 text-xs font-semibold text-[#111110] hover:bg-[#f7f6f2] data-selected:border-[#0e7c66] data-selected:bg-[#e7f5f1] data-selected:text-[#065f46]"
                        >
                          <Terminal className="h-4 w-4" aria-hidden="true" />
                          Local CLI
                        </TabsTab>
                      </TabsList>

                      {appStatus.configured && (
                        <TabsPanel value="app" className="mt-5 space-y-5">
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
                              className="w-full"
                            >
                              <SegmentedControlIndicator />
                              <SegmentedControlItem
                                value="top"
                                className="flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-xs font-semibold text-[#5c5b57] transition-colors duration-150 hover:text-[#111110] data-checked:text-[#065f46]"
                              >
                                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                                Top
                              </SegmentedControlItem>
                              <SegmentedControlItem
                                value="after-heading"
                                className="flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-xs font-semibold text-[#5c5b57] transition-colors duration-150 hover:text-[#111110] data-checked:text-[#065f46]"
                              >
                                <AlignLeft className="h-3.5 w-3.5" aria-hidden="true" />
                                After heading
                              </SegmentedControlItem>
                              <SegmentedControlItem
                                value="bottom"
                                className="flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-xs font-semibold text-[#5c5b57] transition-colors duration-150 hover:text-[#111110] data-checked:text-[#065f46]"
                              >
                                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                                Bottom
                              </SegmentedControlItem>
                            </SegmentedControl>
                            <p className="text-[11px] text-[#6e6c65]">
                              Move the COOL-BADGES comments anytime.
                            </p>
                          </div>

                          {appStatus.connected && appStatus.login ? (
                            <div className="space-y-4">
                              <div className="flex items-center justify-between gap-2 rounded-xl border border-[#e4e2dc] bg-[#faf9f6] px-4 py-2.5 text-xs">
                                <span className="font-mono font-semibold text-[#111110]">
                                  {appStatus.login}/{appStatus.login}
                                </span>
                                <a
                                  href={`https://github.com/${encodeURIComponent(appStatus.login)}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 font-semibold text-[#0e7c66] hover:underline"
                                >
                                  View profile
                                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                </a>
                              </div>

                              <Button
                                onClick={handleAppSync}
                                disabled={isSyncingApp}
                                className="cta-primary flex h-12 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold disabled:opacity-60"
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

                              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#eceae3] bg-[#faf9f6] px-3.5 py-2.5 text-xs">
                                <span className="font-medium text-[#5c5b57]">
                                  Like your new badges? Support the open-source repo.
                                </span>
                                <a
                                  href="https://github.com/kbtale/cool-readme-badges"
                                  target="_blank"
                                  rel="noreferrer"
                                  className="cta-secondary inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold"
                                >
                                  <Star
                                    className="h-3.5 w-3.5 fill-[#f59e0b] text-[#b8820c]"
                                    aria-hidden="true"
                                  />
                                  Star on GitHub
                                </a>
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#eceae3] pt-4">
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
                                      className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium text-[#5c5b57] hover:bg-[#f2f1ec] hover:text-[#111110]"
                                    >
                                      Uninstall app
                                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                    </a>
                                  )}
                                  <button
                                    type="button"
                                    onClick={handleAppLogout}
                                    className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium text-[#5c5b57] hover:bg-[#f2f1ec] hover:text-[#111110]"
                                  >
                                    <LogOut className="h-3 w-3" aria-hidden="true" />
                                    Sign out
                                  </button>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-5">
                              <a
                                href={appInstallHref}
                                className="cta-primary flex h-12 w-full items-center justify-center gap-2.5 rounded-xl px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e7c66]"
                              >
                                <GithubMark className="h-5 w-5" />
                                Install GitHub App
                              </a>

                              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                <div className="flex items-start gap-2 text-xs leading-snug text-[#5c5b57]">
                                  <span
                                    className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-[#0e7c66] text-white"
                                    aria-hidden="true"
                                  >
                                    <Check className="h-3 w-3 stroke-[2.5]" />
                                  </span>
                                  <span>No workflow files added to your repo</span>
                                </div>
                                <div className="flex items-start gap-2 text-xs leading-snug text-[#5c5b57]">
                                  <span
                                    className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-[#0e7c66] text-white"
                                    aria-hidden="true"
                                  >
                                    <Check className="h-3 w-3 stroke-[2.5]" />
                                  </span>
                                  <span>Automatic badges.svg and README.md injection</span>
                                </div>
                                <div className="flex items-start gap-2 text-xs leading-snug text-[#5c5b57]">
                                  <span
                                    className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-[#0e7c66] text-white"
                                    aria-hidden="true"
                                  >
                                    <Check className="h-3 w-3 stroke-[2.5]" />
                                  </span>
                                  <span>Daily refresh with clean removal anytime</span>
                                </div>
                              </div>

                              <div className="border-t border-[#eceae3] pt-4 text-center text-xs text-[#6e6c65]">
                                Already installed?{' '}
                                <a
                                  href="/api/github/login"
                                  className="font-semibold text-[#0e7c66] hover:underline"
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
                          <div className="mt-1.5 flex items-center rounded-xl border border-[#dcdad2] bg-white px-3 focus-within:border-[#0e7c66]">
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
                              className="pressable flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0e7c66] px-4 text-sm font-semibold text-white shadow-xs hover:bg-[#0b6654]"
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

                          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e4e2dc] pt-3 text-xs text-[#5c5b57]">
                            <span>Self-hosted GitHub Actions workflow</span>
                            <button
                              type="button"
                              onClick={() => handleCopyText(workflowYaml, 'Workflow YAML')}
                              className="inline-flex items-center gap-1.5 font-semibold text-[#0e7c66] hover:underline"
                            >
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              Copy workflow YAML
                            </button>
                          </div>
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
                            className="pressable inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#0e7c66] px-4 text-xs font-semibold text-white shadow-xs hover:bg-[#0b6654]"
                          >
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            Copy command
                          </Button>
                        </div>
                      </TabsPanel>
                    </Tabs>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            <section
              aria-label="Badge style"
              className="rounded-2xl border border-[#dfddd6] bg-white p-4 shadow-[0_1px_2px_rgba(17,17,16,0.03),0_12px_28px_-14px_rgba(17,17,16,0.08)]"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#5c5b57]">
                  Badge Style
                </h2>
                <span className="font-mono text-[11px] text-[#7b7971]">
                  8 pure SVG themes
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
                {THEME_GALLERY.map((item) => {
                  const isSelected = theme === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTheme(item.id)}
                      aria-pressed={isSelected}
                      className={`theme-tile pressable flex min-h-[104px] flex-col items-center justify-start rounded-xl border p-2 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e7c66] ${
                        isSelected
                          ? 'border-[#0e7c66] bg-[#f8fdfb] ring-1 ring-[#0e7c66]'
                          : 'border-[#eceae3] bg-[#faf9f6] hover:border-[#d6d3cb] hover:bg-white'
                      }`}
                    >
                      <div
                        className={`theme-thumb flex h-14 w-14 items-center justify-center rounded-lg ${
                          canvasBackdrop === 'dark' ? 'bg-[#0d1117]' : 'bg-white'
                        }`}
                        dangerouslySetInnerHTML={{ __html: themeThumbnails[item.id] ?? '' }}
                      />
                      <span className="mt-2 text-[11px] font-semibold leading-tight text-[#111110]">
                        {item.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        </section>

        <section
          id="badge-guide"
          aria-label="All 30 badges"
          className="mt-16 scroll-mt-24 border-t border-[#e4e2dc] pt-12"
        >
          <div className="mb-6 space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-extrabold tracking-[-0.03em] text-[#111110] sm:text-[28px]">
                  All 30 badges
                </h2>
                <p className="mt-1 max-w-2xl text-sm text-[#5c5b57]">
                  Every badge unlocks in clean Base and levels up through Bronze, Silver, Gold, and volcanic Obsidian. 18 work in instant preview, 9 get full 365-day accuracy with the GitHub App, and 3 require the GitHub App.
                </p>
              </div>

              <div className="relative w-full sm:w-64">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#7b7971]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="Filter badges by name or rule"
                  value={guideQuery}
                  onChange={(e) => setGuideQuery(e.target.value)}
                  placeholder="Search badges..."
                  className="h-9 w-full rounded-xl border border-[#dcdad2] bg-white pr-8 pl-8.5 text-xs text-[#111110] placeholder:text-[#8c8a82] transition-[border-color,box-shadow] duration-150 focus:border-[#0e7c66] focus:ring-2 focus:ring-[#0e7c66]/15 focus:outline-none"
                />
                {guideQuery && (
                  <button
                    type="button"
                    onClick={() => setGuideQuery('')}
                    aria-label="Clear badge search"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-[#7b7971] hover:text-[#111110]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <div className="max-w-full overflow-x-auto pb-1">
              <SegmentedControl
                aria-label="Filter badges by category"
                value={guideCategory}
                onValueChange={(next) => {
                  if (
                    next === 'all' ||
                    next === 'rest' ||
                    next === 'graphql-only' ||
                    next === 'temporal' ||
                    next === 'language' ||
                    next === 'collaboration' ||
                    next === 'milestones' ||
                    next === 'craft'
                  ) {
                    setGuideCategory(next);
                  }
                }}
              >
                <SegmentedControlIndicator />
                {BADGE_GUIDE_FILTERS.map((filter) => (
                  <SegmentedControlItem
                    key={filter.value}
                    value={filter.value}
                    className="inline-flex h-8 cursor-pointer items-center whitespace-nowrap rounded-lg px-3 text-xs font-semibold text-[#5c5b57] transition-colors duration-150 hover:text-[#111110] data-checked:text-[#065f46]"
                  >
                    {filter.label}
                  </SegmentedControlItem>
                ))}
              </SegmentedControl>
            </div>
          </div>

          {visibleGuideEntries.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#d6d3cb] bg-white/70 px-6 py-12 text-center">
              <p className="text-sm font-semibold text-[#111110]">No matching badges</p>
              <p className="mt-1 text-xs text-[#5c5b57]">
                Try a different keyword or reset the category filter.
              </p>
              <Button
                onClick={() => {
                  setGuideQuery('');
                  setGuideCategory('all');
                }}
                className="cta-secondary mt-4 inline-flex h-8 items-center rounded-lg px-3 text-xs font-semibold"
              >
                Reset filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {visibleGuideEntries.map((entry) => {
                const meta = badgeRegistry[entry.id];
                const evaluation = evaluationsById.get(entry.id);
                const showLiveStatus = dataSource !== 'demo' && evaluation !== undefined;
                const isGraphqlOnly = meta?.dataSource === 'graphql-only';
                const isRestFull = meta?.dataSource === 'rest';
                const availabilityText = isGraphqlOnly
                  ? 'GitHub App required'
                  : isRestFull
                    ? 'Instant preview'
                    : 'Full with App';
                return (
                  <article
                    key={entry.id}
                    className="grid grid-cols-[72px_minmax(0,1fr)] items-start gap-x-4 rounded-2xl border border-[#e4e2dc] bg-white p-4 shadow-[0_1px_2px_rgba(17,17,16,0.03)] transition-[border-color,box-shadow] duration-200 hover:border-[#cfcbb8] hover:shadow-[0_10px_24px_-14px_rgba(17,17,16,0.14)]"
                  >
                    <div
                      className={`badge-guide-thumb mt-0.5 flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-xl border sm:row-span-2 ${
                        canvasBackdrop === 'dark'
                          ? 'border-[#21262d] bg-[#0d1117]'
                          : 'border-[#eceae3] bg-[#faf9f6]'
                      }`}
                      dangerouslySetInnerHTML={{ __html: badgeGuideThumbnails[entry.id] ?? '' }}
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold tracking-[-0.015em] text-[#111110]">
                            {meta?.title ?? entry.id}
                          </h3>
                          <span className="text-[11px] font-medium text-[#7b7971]">
                            {BADGE_CATEGORY_LABELS[entry.category]}
                            {' · '}
                            <span
                              className={
                                isGraphqlOnly
                                  ? 'font-semibold text-amber-800'
                                  : isRestFull
                                    ? 'font-semibold text-[#0e7c66]'
                                    : 'text-[#6e6c65]'
                              }
                            >
                              {availabilityText}
                            </span>
                          </span>
                        </div>
                        {showLiveStatus && evaluation.unlocked && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#0e7c66] px-2 py-0.5 text-[10px] font-semibold text-white">
                            <Check className="h-2.5 w-2.5" aria-hidden="true" />
                            Earned
                          </span>
                        )}
                        {showLiveStatus && !evaluation.unlocked && !isGraphqlOnly && (
                          <span className="font-mono text-[10px] font-medium text-[#8c8a82]">
                            Locked
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#5c5b57]">{entry.rule}</p>
                    </div>
                    <div className="col-span-2 min-w-0 sm:col-span-1 sm:col-start-2">
                      {meta?.tiers && (
                        <div
                          aria-label="Tier thresholds"
                          className="mt-3 grid grid-cols-5 gap-1 rounded-xl border border-[#e8e5dc] bg-[#f6f5f0] p-1"
                        >
                          {TIER_STYLES.map((tierStyle, index) => {
                            const selectedOverride = guideTierOverrides[entry.id];
                            const isPreviewed = selectedOverride === tierStyle.key;
                            const isEarnedTier =
                              !selectedOverride &&
                              showLiveStatus &&
                              evaluation.tier === tierStyle.key;
                            const isActive = isPreviewed || isEarnedTier;
                            const isDimmed =
                              !selectedOverride &&
                              showLiveStatus &&
                              evaluation.tier !== tierStyle.key;
                            return (
                              <button
                                key={tierStyle.key}
                                type="button"
                                aria-pressed={isPreviewed}
                                title={`Preview ${meta.title} in ${tierStyle.label} finish`}
                                onClick={() =>
                                  setGuideTierOverrides((prev) => {
                                    if (prev[entry.id] === tierStyle.key) {
                                      const next = { ...prev };
                                      delete next[entry.id];
                                      return next;
                                    }
                                    return { ...prev, [entry.id]: tierStyle.key };
                                  })
                                }
                                className={`pressable flex min-w-0 flex-col items-center justify-center rounded-lg border px-1 py-1.5 text-center transition-[border-color,box-shadow,opacity,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0e7c66] ${
                                  tierStyle.stepSurface
                                } ${isActive ? tierStyle.activeRing : ''} ${
                                  isDimmed ? 'opacity-55 hover:opacity-100' : ''
                                }`}
                              >
                                <span
                                  className={`whitespace-nowrap font-mono text-[10.5px] font-bold leading-tight tracking-tight tabular-nums sm:text-[11px] ${tierStyle.stepValue}`}
                                >
                                  {meta.tiers[index]}
                                </span>
                                <span
                                  className={`mt-0.5 whitespace-nowrap text-[9.5px] font-semibold leading-none tracking-[0.01em] ${tierStyle.stepLabel}`}
                                >
                                  {tierStyle.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                      {isGraphqlOnly && meta?.dataSourceNote && (
                        <p className="mt-1.5 text-[11px] font-medium leading-snug text-amber-900">
                          {meta.dataSourceNote}
                        </p>
                      )}
                      {showLiveStatus &&
                        evaluation.statLabel &&
                        !(dataSource === 'rest' && isGraphqlOnly) && (
                          <p className="mt-1.5 font-mono text-[11px] text-[#6e6c65] tabular-nums">
                            @{profile.username}: {evaluation.statLabel}
                          </p>
                        )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <footer className="footer-obsidian border-t border-white/10 text-[#f7f6f2]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center">
            <div>
              <h2 className="text-3xl font-extrabold tracking-[-0.035em] text-white sm:text-4xl">
                Forge your GitHub profile.
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#a8a69e]">
                30 tiered developer achievements across 8 handcrafted SVG themes, refreshed automatically in your profile README every day.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button
                  onClick={() => setInstallDialogOpen(true)}
                  className="cta-primary group inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10b981]"
                >
                  <GithubMark className="h-4 w-4" />
                  {appStatus.connected ? 'Manage GitHub App' : 'Add to my GitHub Repo'}
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Button>
                <a
                  href="#studio-top"
                  className="cta-ghost-dark inline-flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60"
                >
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  Back to studio
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 backdrop-blur-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#a8a69e]">
                  Five Material Tiers
                </span>
                <span className="font-mono text-[11px] text-[#7c7a72]">
                  Pure SVG · Zero Hosting
                </span>
              </div>
              <div className="mt-4 grid grid-cols-5 gap-2.5">
                {TIER_STYLES.map((tierStyle) => (
                  <a
                    key={tierStyle.key}
                    href="#studio-top"
                    onClick={() => setPreviewTierOverride(tierStyle.key)}
                    className="material-specimen pressable group flex flex-col items-center rounded-xl border border-white/10 bg-white/[0.03] p-2 text-center hover:border-white/25 hover:bg-white/[0.07]"
                  >
                    <span
                      className="swatch-svg block aspect-square w-full max-w-[54px] overflow-hidden rounded-[10px]"
                      dangerouslySetInnerHTML={{ __html: darkMaterialSwatches[tierStyle.key] }}
                    />
                    <span className="mt-2 text-[10px] font-semibold tracking-wide text-[#e5e3dc] group-hover:text-white">
                      {tierStyle.label}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#8f8d85]">
            <div className="flex flex-wrap items-center gap-2.5">
              <img src="./favicon.svg" alt="" width={20} height={20} className="h-5 w-5 rounded" />
              <span className="font-semibold text-[#f7f6f2]">Cool Readme Badges</span>
              <span className="text-white/25" aria-hidden="true">
                /
              </span>
              <span>Open-source GPL-3.0</span>
            </div>
            <div className="flex flex-wrap items-center gap-5 font-medium">
              <a href="#studio-top" className="transition-colors hover:text-white">
                Studio
              </a>
              <a href="#badge-guide" className="transition-colors hover:text-white">
                All 30 badges
              </a>
              <a
                href="https://github.com/kbtale/cool-readme-badges"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-white"
              >
                GitHub
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
              <a
                href="https://github.com/kbtale/cool-readme-badges/issues"
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-white"
              >
                Issues
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
