import type { BadgeSortBy } from '../calculators/types.js';
import type { ThemeConfig } from './generateSVG.js';

export const BADGES_START_MARKER = '<!-- COOL-BADGES:START -->';
export const BADGES_END_MARKER = '<!-- COOL-BADGES:END -->';

export type ReadmePlacement = 'bottom' | 'top' | 'after-heading';

export interface SavedBadgeConfig {
  theme?: string;
  colorMode?: 'dark' | 'light' | 'auto';
  columns?: number;
  sortBy?: BadgeSortBy;
  showLocked?: boolean;
  showStats?: boolean;
  showTiers?: boolean;
  outputMode?: 'grid' | 'individual';
  maxBadges?: number | null;
  excludeBadges?: string[];
  customTheme?: ThemeConfig;
  placement?: ReadmePlacement;
}

export interface ReadmeInjectionOptions {
  placement?: ReadmePlacement;
  config?: SavedBadgeConfig;
  replaceOnly?: boolean;
}

export interface ReadmeInjectionResult {
  updated: boolean;
  foundMarkers: boolean;
  appended: boolean;
  content: string;
}

export interface ReadmeRemovalResult {
  removed: boolean;
  content: string;
}

const START_MARKER_REGEX = /<!--\s*COOL-BADGES:START(?:\s+(\{[^\n]*?\}))?\s*-->/;
const END_MARKER_REGEX = /<!--\s*COOL-BADGES:END\s*-->/;

function formatStartMarker(config?: SavedBadgeConfig): string {
  if (!config || Object.keys(config).length === 0) {
    return BADGES_START_MARKER;
  }
  const safeJson = JSON.stringify(config).replace(/-->/g, '--\\u003e');
  return `<!-- COOL-BADGES:START ${safeJson} -->`;
}

export function parseReadmeBadgeConfig(readmeContent: string): SavedBadgeConfig | null {
  const match = START_MARKER_REGEX.exec(readmeContent);
  if (!match || !match[1]) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(match[1]);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function hasReadmeBadgeMarkers(readmeContent: string): boolean {
  const startMatch = START_MARKER_REGEX.exec(readmeContent);
  const endMatch = END_MARKER_REGEX.exec(readmeContent);
  return Boolean(startMatch && endMatch && endMatch.index > startMatch.index);
}

function insertBlockAtPlacement(
  readmeContent: string,
  block: string,
  placement: ReadmePlacement
): string {
  const trimmed = readmeContent.trim();
  if (!trimmed) {
    return `${block}\n`;
  }

  if (placement === 'top') {
    return `${block}\n\n${readmeContent.trimStart()}`;
  }

  if (placement === 'after-heading') {
    const lines = readmeContent.split(/\r?\n/);
    const headingIndex = lines.findIndex((line) =>
      /^\s*(?:#{1,6}\s+\S|<h1[\s>])/i.test(line)
    );
    if (headingIndex !== -1) {
      const before = lines.slice(0, headingIndex + 1).join('\n').trimEnd();
      const after = lines.slice(headingIndex + 1).join('\n').replace(/^\s*\n/, '');
      return after ? `${before}\n\n${block}\n\n${after}` : `${before}\n\n${block}\n`;
    }
    return `${block}\n\n${readmeContent.trimStart()}`;
  }

  return `${readmeContent.trimEnd()}\n\n${block}\n`;
}

function findMarkerSpan(readmeContent: string): { startIndex: number; endOffset: number } | null {
  const startMatch = START_MARKER_REGEX.exec(readmeContent);
  const endMatch = END_MARKER_REGEX.exec(readmeContent);
  if (!startMatch || !endMatch || endMatch.index < startMatch.index) return null;
  return { startIndex: startMatch.index, endOffset: endMatch.index + endMatch[0].length };
}

export function injectReadmeBadges(
  readmeContent: string,
  markdownSnippet: string,
  options: ReadmeInjectionOptions = {}
): ReadmeInjectionResult {
  const span = findMarkerSpan(readmeContent);
  const effectiveConfig = options.config ?? parseReadmeBadgeConfig(readmeContent) ?? undefined;
  const startMarker = formatStartMarker(effectiveConfig);

  if (!span) {
    if (options.replaceOnly) {
      return { updated: false, foundMarkers: false, appended: false, content: readmeContent };
    }
    const block = `${startMarker}\n${markdownSnippet}\n${BADGES_END_MARKER}`;
    const placement = options.placement ?? effectiveConfig?.placement ?? 'bottom';
    const nextContent = insertBlockAtPlacement(readmeContent, block, placement);
    return { updated: nextContent !== readmeContent, foundMarkers: false, appended: true, content: nextContent };
  }

  const before = readmeContent.slice(0, span.startIndex);
  const after = readmeContent.slice(span.endOffset);
  const nextContent = `${before}${startMarker}\n${markdownSnippet}\n${BADGES_END_MARKER}${after}`;
  return { updated: nextContent !== readmeContent, foundMarkers: true, appended: false, content: nextContent };
}

export function removeReadmeBadges(readmeContent: string): ReadmeRemovalResult {
  const startMatch = START_MARKER_REGEX.exec(readmeContent);
  const endMatch = END_MARKER_REGEX.exec(readmeContent);

  if (!startMatch || !endMatch || endMatch.index < startMatch.index) {
    return {
      removed: false,
      content: readmeContent,
    };
  }

  const before = readmeContent.slice(0, startMatch.index).trimEnd();
  const after = readmeContent.slice(endMatch.index + endMatch[0].length).trimStart();

  let nextContent = '';
  if (before && after) {
    nextContent = `${before}\n\n${after}`;
  } else if (before) {
    nextContent = `${before}\n`;
  } else if (after) {
    nextContent = after;
  }

  return {
    removed: nextContent !== readmeContent,
    content: nextContent,
  };
}
