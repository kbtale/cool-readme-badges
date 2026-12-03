import * as fs from 'node:fs';
import * as path from 'node:path';

export const BADGES_START_MARKER = '<!-- COOL-BADGES:START -->';
export const BADGES_END_MARKER = '<!-- COOL-BADGES:END -->';

export interface ReadmeInjectionResult {
  updated: boolean;
  foundMarkers: boolean;
  appended: boolean;
  content: string;
}

export function injectReadmeBadges(
  readmeContent: string,
  markdownSnippet: string
): ReadmeInjectionResult {
  const startIndex = readmeContent.indexOf(BADGES_START_MARKER);
  const endIndex = readmeContent.indexOf(BADGES_END_MARKER);

  if (startIndex === -1 || endIndex === -1 || endIndex < startIndex) {
    const trimmed = readmeContent.trimEnd();
    const block = `${BADGES_START_MARKER}\n${markdownSnippet}\n${BADGES_END_MARKER}\n`;
    const nextContent = trimmed.length > 0 ? `${trimmed}\n\n${block}` : block;

    return {
      updated: nextContent !== readmeContent,
      foundMarkers: false,
      appended: true,
      content: nextContent,
    };
  }

  const before = readmeContent.slice(0, startIndex + BADGES_START_MARKER.length);
  const after = readmeContent.slice(endIndex);
  const nextContent = `${before}\n${markdownSnippet}\n${after}`;

  return {
    updated: nextContent !== readmeContent,
    foundMarkers: true,
    appended: false,
    content: nextContent,
  };
}

export function updateReadmeFile(
  absoluteReadmePath: string,
  markdownSnippet: string
): ReadmeInjectionResult {
  const currentContent = fs.existsSync(absoluteReadmePath)
    ? fs.readFileSync(absoluteReadmePath, 'utf-8')
    : '';
  const result = injectReadmeBadges(currentContent, markdownSnippet);

  if (result.updated) {
    const dir = path.dirname(absoluteReadmePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(absoluteReadmePath, result.content, 'utf-8');
  }

  return result;
}
