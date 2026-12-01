import { basicTheme } from './basic/index.js';
import type { BadgeTheme } from './types.js';

export const themeRegistry: Record<string, BadgeTheme> = {
  basic: basicTheme,
};

export type { BadgeTheme, BadgeVisual } from './types.js';
