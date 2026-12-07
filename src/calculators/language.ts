import type { DeveloperProfile } from '../fetcher/types.js';
import type { BadgeEvaluation } from './types.js';
import { evaluateMetric, formatCompactNumber } from './tiers.js';

function measureLanguages(languages: DeveloperProfile['languages']) {
  const entries = Object.entries(languages);
  const totalBytes = entries.reduce((sum, [, lang]) => sum + lang.size, 0);
  const threshold = totalBytes * 0.01;
  let significant = 0;
  let markdownBytes = 0;

  for (const [name, lang] of entries) {
    if (totalBytes > 0 && lang.size >= threshold) significant++;
    if (name.toLowerCase() === 'markdown') markdownBytes += lang.size;
  }

  return {
    significant,
    markdownPct: totalBytes > 0 ? (markdownBytes / totalBytes) * 100 : 0,
  };
}

function measureRepoLanguageStats(repositories: DeveloperProfile['repositories']) {
  let bestCompactStars = 0;
  let bestCompactKb = 0;
  const counts = new Map<string, number>();

  for (const repo of repositories) {
    if (
      repo.diskUsage < 50 &&
      repo.primaryLanguage?.toLowerCase() !== 'markdown' &&
      repo.stars > bestCompactStars
    ) {
      bestCompactStars = repo.stars;
      bestCompactKb = repo.diskUsage;
    }
    if (repo.primaryLanguage) {
      counts.set(repo.primaryLanguage, (counts.get(repo.primaryLanguage) ?? 0) + 1);
    }
  }

  let topLang: string | null = null;
  let topCount = 0;
  for (const [lang, count] of counts) {
    if (count > topCount) {
      topCount = count;
      topLang = lang;
    }
  }

  return { bestCompactStars, bestCompactKb, topLang, topCount };
}

export function evaluateLanguageBadges(profile: DeveloperProfile): BadgeEvaluation[] {
  const { significant, markdownPct } = measureLanguages(profile.languages);
  const { bestCompactStars, bestCompactKb, topLang, topCount } = measureRepoLanguageStats(
    profile.repositories
  );

  return [
    evaluateMetric({
      id: 'polyglot',
      category: 'language',
      value: significant,
      thresholds: [5, 7, 10, 13, 16],
      statLabel: `${significant} languages`,
    }),
    evaluateMetric({
      id: 'omniglot',
      category: 'language',
      value: significant,
      thresholds: [10, 12, 15, 18, 22],
      statLabel: `${significant} languages`,
    }),
    evaluateMetric({
      id: 'wordsmith',
      category: 'language',
      value: markdownPct,
      thresholds: [25, 35, 50, 65, 80],
      strictBase: true,
      statLabel: `${Math.round(markdownPct)}% Markdown`,
    }),
    evaluateMetric({
      id: 'codeDiet',
      category: 'language',
      value: bestCompactStars,
      thresholds: [128, 300, 750, 2000, 5000],
      strictBase: true,
      statLabel: (tier) =>
        tier !== null
          ? `${formatCompactNumber(bestCompactStars)} stars in ${bestCompactKb}KB`
          : `${formatCompactNumber(bestCompactStars)} stars (<50KB)`,
    }),
    evaluateMetric({
      id: 'stackSpecialist',
      category: 'language',
      value: topCount,
      thresholds: [15, 25, 40, 65, 100],
      statLabel: topLang ? `${topCount} ${topLang} repos` : `${topCount} repos`,
    }),
  ];
}
