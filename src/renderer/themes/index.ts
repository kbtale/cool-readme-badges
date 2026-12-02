import { basicTheme } from './basic/index.js';
import { minimalTheme } from './minimal/index.js';
import { retroPixelTheme } from './retro-pixel/index.js';
import { highContrastTheme } from './high-contrast/index.js';
import type { BadgeTheme } from './types.js';

export const themeRegistry: Record<string, BadgeTheme> = {
  basic: basicTheme,
  minimal: minimalTheme,
  'retro-pixel': retroPixelTheme,
  'high-contrast': highContrastTheme,
};

export const THEME_NAMES = Object.keys(themeRegistry);

export type { BadgeRenderContext, BadgeTheme, ThemePalette } from './types.js';
