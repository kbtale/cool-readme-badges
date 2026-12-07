import { describe, it, expect } from 'vitest';
import { evaluateLanguageBadges } from '../language.js';
import { emptyProfile, polyglotProfile } from '../../__tests__/mocks/profiles.js';
import type { BadgeEvaluation } from '../types.js';

function isUnlocked(badges: BadgeEvaluation[], id: string): boolean {
  return badges.find((b) => b.id === id)?.unlocked ?? false;
}

describe('Language Badges', () => {
  it('should not award any badges for an empty profile', () => {
    const result = evaluateLanguageBadges(emptyProfile);
    expect(isUnlocked(result, 'polyglot')).toBe(false);
    expect(isUnlocked(result, 'omniglot')).toBe(false);
  });

  it('should award Polyglot for 5 languages', () => {
    const result = evaluateLanguageBadges(polyglotProfile);
    expect(isUnlocked(result, 'polyglot')).toBe(true);
    expect(isUnlocked(result, 'omniglot')).toBe(false);
  });

  it('should award Omniglot for 10 languages', () => {
    const result = evaluateLanguageBadges({
      ...polyglotProfile,
      languages: {
        ...polyglotProfile.languages,
        Go: { size: 1000, color: '#00ADD8' },
        Rust: { size: 1000, color: '#dea584' },
        Java: { size: 1000, color: '#b07219' },
        PHP: { size: 1000, color: '#4F5D95' },
        Ruby: { size: 1000, color: '#701516' },
      },
    });
    expect(isUnlocked(result, 'omniglot')).toBe(true);
  });

  it('should award Wordsmith for documentation focus', () => {
    const result = evaluateLanguageBadges({
      ...emptyProfile,
      languages: {
        Markdown: { size: 9000, color: '#083fa1' },
        TypeScript: { size: 1000, color: '#3178c6' },
      },
    });
    expect(isUnlocked(result, 'wordsmith')).toBe(true);
  });

  it('should award Code Diet for compact popular repos', () => {
    const result = evaluateLanguageBadges({
      ...emptyProfile,
      repositories: [
        {
          name: 'repo1',
          stars: 129,
          forks: 0,
          diskUsage: 40,
          primaryLanguage: 'TypeScript',
          createdAt: '2024-01-01T00:00:00Z',
          isArchived: false,
          totalCommits: 0,
          collaboratorCount: 1,
          languages: [],
        },
      ],
    });
    expect(isUnlocked(result, 'codeDiet')).toBe(true);
  });

  it('should not award Polyglot when all language byte sizes are zero', () => {
    const result = evaluateLanguageBadges({
      ...emptyProfile,
      languages: {
        TypeScript: { size: 0, color: '#3178c6' },
        JavaScript: { size: 0, color: '#f1e05a' },
        HTML: { size: 0, color: '#e34c26' },
        CSS: { size: 0, color: '#563d7c' },
        Python: { size: 0, color: '#3572A5' },
      },
    });
    expect(isUnlocked(result, 'polyglot')).toBe(false);
    expect(isUnlocked(result, 'omniglot')).toBe(false);
  });
});
