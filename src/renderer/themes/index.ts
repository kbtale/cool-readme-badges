import { basicTheme } from './basic/index.js';
import { minimalTheme } from './minimal/index.js';
import { retroPixelTheme } from './retro-pixel/index.js';
import { highContrastTheme } from './high-contrast/index.js';
import { clayTheme } from './clay/index.js';
import { charactersTheme } from './characters/index.js';
import { blueprintTheme } from './blueprint/index.js';
import { stickerTheme } from './sticker/index.js';
import type { BadgeTheme } from './types.js';

export const themeRegistry: Record<string, BadgeTheme> = {
  basic: basicTheme,
  minimal: minimalTheme,
  'retro-pixel': retroPixelTheme,
  'high-contrast': highContrastTheme,
  clay: clayTheme,
  characters: charactersTheme,
  blueprint: blueprintTheme,
  sticker: stickerTheme,
};

export const DEFAULT_THEME: BadgeTheme = clayTheme;
export const THEME_NAMES = Object.keys(themeRegistry);

export type { BadgeRenderContext, BadgeTheme, ThemePalette } from './types.js';
