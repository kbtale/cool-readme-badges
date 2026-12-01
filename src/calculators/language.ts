import type { DeveloperProfile } from '../fetcher/types.js';

export interface LanguageBadgeResult {
  polyglot: boolean;
  omniglot: boolean;
  wordsmith: boolean;
  codeDiet: boolean;
}

export function calculateLanguageBadges(profile: DeveloperProfile): LanguageBadgeResult {
  const { languages, repositories } = profile;

  let totalByteSize = 0;
  for (const lang of Object.values(languages)) {
    totalByteSize += lang.size;
  }

  const onePercentThreshold = totalByteSize * 0.01;
  let significantLanguagesCount = 0;
  let markdownSize = 0;

  for (const [name, lang] of Object.entries(languages)) {
    if (totalByteSize > 0 && lang.size >= onePercentThreshold) {
      significantLanguagesCount++;
    }
    if (name.toLowerCase() === 'markdown') {
      markdownSize += lang.size;
    }
  }

  const isWordsmith = totalByteSize > 0 && markdownSize / totalByteSize > 0.25;

  let isCodeDiet = false;

  for (const repo of repositories) {
    if (
      repo.stars > 128 &&
      repo.diskUsage < 50 &&
      repo.primaryLanguage?.toLowerCase() !== 'markdown'
    ) {
      isCodeDiet = true;
      break;
    }
  }

  return {
    polyglot: significantLanguagesCount >= 5,
    omniglot: significantLanguagesCount >= 10,
    wordsmith: isWordsmith,
    codeDiet: isCodeDiet,
  };
}
