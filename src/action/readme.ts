import * as fs from 'node:fs';

export const BADGES_START_MARKER = '<!-- COOL-BADGES:START -->';
export const BADGES_END_MARKER = '<!-- COOL-BADGES:END -->';

export interface ReadmeInjectionResult {
  updated: boolean;
  foundMarkers: boolean;
  content: string;
}

export function injectReadmeBadges(
  readmeContent: string,
  markdownSnippet: string
): ReadmeInjectionResult {
  const startIndex = readmeContent.indexOf(BADGES_START_MARKER);
  const endIndex = readmeContent.indexOf(BADGES_END_MARKER);

  if (startIndex === -1 || endIndex === -1 || endIndex < startIndex) {
    return {
      updated: false,
      foundMarkers: false,
      content: readmeContent,
    };
  }

  const before = readmeContent.slice(0, startIndex + BADGES_START_MARKER.length);
  const after = readmeContent.slice(endIndex);
  const nextContent = `${before}\n${markdownSnippet}\n${after}`;

  return {
    updated: nextContent !== readmeContent,
    foundMarkers: true,
    content: nextContent,
  };
}

export function updateReadmeFile(
  absoluteReadmePath: string,
  markdownSnippet: string
): ReadmeInjectionResult {
  if (!fs.existsSync(absoluteReadmePath)) {
    throw new Error(`README file not found at ${absoluteReadmePath}`);
  }

  const currentContent = fs.readFileSync(absoluteReadmePath, 'utf-8');
  const result = injectReadmeBadges(currentContent, markdownSnippet);

  if (result.updated) {
    fs.writeFileSync(absoluteReadmePath, result.content, 'utf-8');
  }

  return result;
}
