import type { DeveloperProfile } from '../fetcher/types.js';
import type { BadgeEvaluation } from './types.js';
import { buildProgress, computeTierScore, formatCompactNumber, resolveTier } from './tiers.js';

export interface LanguageBadgeResult {
  polyglot: boolean;
  omniglot: boolean;
  wordsmith: boolean;
  codeDiet: boolean;
  stackSpecialist: boolean;
}

const POLYGLOT_THRESHOLDS = [5, 7, 10, 13, 16] as const;
const OMNIGLOT_THRESHOLDS = [10, 12, 15, 18, 22] as const;
const WORDSMITH_THRESHOLDS = [25, 35, 50, 65, 80] as const;
const CODE_DIET_THRESHOLDS = [128, 300, 750, 2000, 5000] as const;
const STACK_SPECIALIST_THRESHOLDS = [15, 25, 40, 65, 100] as const;

interface LanguageMetrics {
  significantLanguagesCount: number;
  markdownPct: number;
  bestCompactRepoStars: number;
  bestCompactRepoKb: number;
  topLanguageName: string | null;
  topLanguageRepoCount: number;
}

function measureLanguageMetrics(profile: DeveloperProfile): LanguageMetrics {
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

  let bestCompactRepoStars = 0;
  let bestCompactRepoKb = 0;
  const repoCountByLanguage = new Map<string, number>();

  for (const repo of repositories) {
    if (repo.diskUsage < 50 && repo.primaryLanguage?.toLowerCase() !== 'markdown') {
      if (repo.stars > bestCompactRepoStars) {
        bestCompactRepoStars = repo.stars;
        bestCompactRepoKb = repo.diskUsage;
      }
    }

    if (repo.primaryLanguage) {
      repoCountByLanguage.set(
        repo.primaryLanguage,
        (repoCountByLanguage.get(repo.primaryLanguage) ?? 0) + 1
      );
    }
  }

  let topLanguageName: string | null = null;
  let topLanguageRepoCount = 0;
  for (const [lang, count] of repoCountByLanguage.entries()) {
    if (count > topLanguageRepoCount) {
      topLanguageRepoCount = count;
      topLanguageName = lang;
    }
  }

  return {
    significantLanguagesCount,
    markdownPct: totalByteSize > 0 ? (markdownSize / totalByteSize) * 100 : 0,
    bestCompactRepoStars,
    bestCompactRepoKb,
    topLanguageName,
    topLanguageRepoCount,
  };
}

export function evaluateLanguageBadges(profile: DeveloperProfile): BadgeEvaluation[] {
  const metrics = measureLanguageMetrics(profile);

  const polyglotTier = resolveTier(metrics.significantLanguagesCount, POLYGLOT_THRESHOLDS);
  const polyglotProgress = buildProgress(metrics.significantLanguagesCount, POLYGLOT_THRESHOLDS);

  const omniglotTier = resolveTier(metrics.significantLanguagesCount, OMNIGLOT_THRESHOLDS);
  const omniglotProgress = buildProgress(metrics.significantLanguagesCount, OMNIGLOT_THRESHOLDS);

  const wordsmithTier = resolveTier(metrics.markdownPct, WORDSMITH_THRESHOLDS, true);
  const wordsmithProgress = buildProgress(metrics.markdownPct, WORDSMITH_THRESHOLDS, true);

  const codeDietTier = resolveTier(metrics.bestCompactRepoStars, CODE_DIET_THRESHOLDS, true);
  const codeDietProgress = buildProgress(metrics.bestCompactRepoStars, CODE_DIET_THRESHOLDS, true);

  const specialistTier = resolveTier(metrics.topLanguageRepoCount, STACK_SPECIALIST_THRESHOLDS);
  const specialistProgress = buildProgress(metrics.topLanguageRepoCount, STACK_SPECIALIST_THRESHOLDS);

  const codeDietLabel =
    codeDietTier !== null
      ? `${formatCompactNumber(metrics.bestCompactRepoStars)} stars in ${metrics.bestCompactRepoKb}KB`
      : `${formatCompactNumber(metrics.bestCompactRepoStars)} stars (<50KB)`;

  const specialistLabel = metrics.topLanguageName
    ? `${metrics.topLanguageRepoCount} ${metrics.topLanguageName} repos`
    : `${metrics.topLanguageRepoCount} repos`;

  return [
    {
      id: 'polyglot',
      category: 'language',
      unlocked: polyglotTier !== null,
      tier: polyglotTier,
      statLabel: `${metrics.significantLanguagesCount} languages`,
      progress: polyglotProgress,
      score: computeTierScore(polyglotTier, polyglotProgress),
    },
    {
      id: 'omniglot',
      category: 'language',
      unlocked: omniglotTier !== null,
      tier: omniglotTier,
      statLabel: `${metrics.significantLanguagesCount} languages`,
      progress: omniglotProgress,
      score: computeTierScore(omniglotTier, omniglotProgress),
    },
    {
      id: 'wordsmith',
      category: 'language',
      unlocked: wordsmithTier !== null,
      tier: wordsmithTier,
      statLabel: `${Math.round(metrics.markdownPct)}% Markdown`,
      progress: wordsmithProgress,
      score: computeTierScore(wordsmithTier, wordsmithProgress),
    },
    {
      id: 'codeDiet',
      category: 'language',
      unlocked: codeDietTier !== null,
      tier: codeDietTier,
      statLabel: codeDietLabel,
      progress: codeDietProgress,
      score: computeTierScore(codeDietTier, codeDietProgress),
    },
    {
      id: 'stackSpecialist',
      category: 'language',
      unlocked: specialistTier !== null,
      tier: specialistTier,
      statLabel: specialistLabel,
      progress: specialistProgress,
      score: computeTierScore(specialistTier, specialistProgress),
    },
  ];
}

export function calculateLanguageBadges(profile: DeveloperProfile): LanguageBadgeResult {
  const metrics = measureLanguageMetrics(profile);
  return {
    polyglot: resolveTier(metrics.significantLanguagesCount, POLYGLOT_THRESHOLDS) !== null,
    omniglot: resolveTier(metrics.significantLanguagesCount, OMNIGLOT_THRESHOLDS) !== null,
    wordsmith: resolveTier(metrics.markdownPct, WORDSMITH_THRESHOLDS, true) !== null,
    codeDiet: resolveTier(metrics.bestCompactRepoStars, CODE_DIET_THRESHOLDS, true) !== null,
    stackSpecialist: resolveTier(metrics.topLanguageRepoCount, STACK_SPECIALIST_THRESHOLDS) !== null,
  };
}
