export {
  generateSVG,
  generateIndividualSVGs,
  buildBadgesMarkdown,
  escapeXml,
  isValidHexColor,
  sanitizeThemeConfig,
  HEX_COLOR_REGEX,
  type ThemeConfig,
  type BadgeInput,
} from './generateSVG.js';
export {
  calculateGrid,
  DEFAULT_GRID_CONFIG,
  type GridConfig,
  type PositionedBadge,
  type GridCalculationResult,
} from './calculateGrid.js';
export { badgeRegistry, type BadgeMetadata } from './badgeInfo.js';
export {
  BADGES_START_MARKER,
  BADGES_END_MARKER,
  injectReadmeBadges,
  removeReadmeBadges,
  parseReadmeBadgeConfig,
  hasReadmeBadgeMarkers,
  type ReadmePlacement,
  type SavedBadgeConfig,
  type ReadmeInjectionOptions,
  type ReadmeInjectionResult,
  type ReadmeRemovalResult,
} from './readmeMarkers.js';
export {
  themeRegistry,
  THEME_NAMES,
  type BadgeTheme,
  type BadgeRenderContext,
  type ThemePalette,
} from './themes/index.js';
export { renderMaterialSwatchSvg } from './themes/tierMaterials.js';
