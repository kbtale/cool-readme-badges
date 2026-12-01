export {
  generateSVG,
  escapeXml,
  isValidHexColor,
  sanitizeThemeConfig,
  HEX_COLOR_REGEX,
  type ThemeConfig,
} from './generateSVG.js';
export { calculateGrid, DEFAULT_GRID_CONFIG, type GridConfig, type PositionedBadge, type GridCalculationResult } from './calculateGrid.js';
export { badgeRegistry, type BadgeMetadata } from './badgeInfo.js';
