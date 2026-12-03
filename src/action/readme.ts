import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  BADGES_START_MARKER,
  BADGES_END_MARKER,
  injectReadmeBadges,
  removeReadmeBadges,
  parseReadmeBadgeConfig,
  type ReadmeInjectionOptions,
  type ReadmeInjectionResult,
} from '../renderer/readmeMarkers.js';

export {
  BADGES_START_MARKER,
  BADGES_END_MARKER,
  injectReadmeBadges,
  removeReadmeBadges,
  parseReadmeBadgeConfig,
};
export type { ReadmeInjectionOptions, ReadmeInjectionResult };

export function updateReadmeFile(
  absoluteReadmePath: string,
  markdownSnippet: string,
  options?: ReadmeInjectionOptions
): ReadmeInjectionResult {
  const currentContent = fs.existsSync(absoluteReadmePath)
    ? fs.readFileSync(absoluteReadmePath, 'utf-8')
    : '';
  const result = injectReadmeBadges(currentContent, markdownSnippet, options);

  if (result.updated) {
    const dir = path.dirname(absoluteReadmePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(absoluteReadmePath, result.content, 'utf-8');
  }

  return result;
}
