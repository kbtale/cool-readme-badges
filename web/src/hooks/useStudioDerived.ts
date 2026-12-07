import { useMemo } from 'react';
import {
  evaluateAllBadges,
  filterAndSortBadges,
  type BadgeTier,
} from '@engine/calculators/index.js';
import {
  DEFAULT_GRID_CONFIG,
  DEFAULT_THEME,
  generateSVG,
  getOwn,
  themeRegistry,
} from '@engine/renderer/index.js';
import { getContrastRatio } from '../utils/contrast.ts';
import { generateCliCommand, generateWorkflowYaml } from '../utils/snippets.ts';
import {
  THEME_GALLERY,
  buildCustomTheme,
  buildMaterialSwatchMap,
  type ProfileState,
  type StudioConfig,
} from '../state/studio.ts';

function resolvePreviewModeKey(config: StudioConfig): 'light' | 'dark' {
  if (config.colorMode === 'light') return 'light';
  if (config.colorMode === 'auto' && config.canvasBackdrop === 'light') return 'light';
  return 'dark';
}

export function resolveActiveUsername(
  installUsername: string,
  usernameInput: string,
  profileState: ProfileState
): string {
  const explicit = installUsername.trim().replace(/^@/, '') || usernameInput.trim().replace(/^@/, '');
  if (explicit) return explicit;
  return profileState.kind !== 'demo' ? profileState.profile.username : '';
}

function useThemeArtifacts(config: StudioConfig, previewModeKey: 'light' | 'dark') {
  const customTheme = useMemo(() => buildCustomTheme(config), [config]);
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

  return {
    customTheme,
    materialSwatches,
    darkMaterialSwatches,
    themeThumbnails,
    effectivePalette,
    contrastRatio,
  };
}

export function useStudioDerived(params: {
  profileState: ProfileState;
  config: StudioConfig;
  previewTierOverride: BadgeTier | null;
  showAllBadges: boolean;
  activeGithubUsername: string;
}) {
  const { profileState, config, previewTierOverride, showAllBadges, activeGithubUsername } = params;
  const previewModeKey = resolvePreviewModeKey(config);
  const themeArtifacts = useThemeArtifacts(config, previewModeKey);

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
      generateSVG(stageBadges, config.theme, config.colorMode, themeArtifacts.customTheme, {
        ...DEFAULT_GRID_CONFIG,
        columns: config.columns,
        showStats: config.showStats,
        showTiers: config.showTiers || previewTierOverride !== null,
        scale: 1,
      }),
    [stageBadges, config, themeArtifacts.customTheme, previewTierOverride]
  );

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
      customTheme: themeArtifacts.customTheme,
      injectReadme: config.injectReadme,
    }),
    [activeGithubUsername, config, themeArtifacts.customTheme]
  );

  return {
    ...themeArtifacts,
    allEvaluations,
    unlockedTotal,
    evaluationsById,
    renderedSvg,
    previewModeKey,
    workflowYaml: useMemo(() => generateWorkflowYaml(exportConfig), [exportConfig]),
    cliCommand: useMemo(() => generateCliCommand(exportConfig), [exportConfig]),
  };
}
