import { describe, it, expect } from 'vitest';
import { evaluateAllBadges, evaluateCraftBadges } from '../index.js';
import { emptyProfile } from '../../__tests__/mocks/profiles.js';
import type { DeveloperProfile } from '../../fetcher/types.js';

describe('REST-Native Craft and Milestone Badges', () => {
  it('unlocks all ten REST-native badges when meeting tightened quality thresholds', () => {
    const now = Date.now();
    const recentIso = new Date(now - 5 * 86400000).toISOString();

    const profile: DeveloperProfile = {
      ...emptyProfile,
      username: 'builder',
      accountCreatedAt: '2018-01-01T00:00:00Z',
      repositoryCount: 30,
      totalForks: 120,
      starredCount: 320,
      repositories: Array.from({ length: 16 }, (_, idx) => ({
        name: `project-${idx}`,
        stars: 20,
        forks: 8,
        diskUsage: 120,
        primaryLanguage: 'TypeScript',
        createdAt: '2021-01-01T00:00:00Z',
        pushedAt: recentIso,
        homepage: `https://project-${idx}.dev`,
        licenseSpdxId: 'MIT',
        topics: [`topic-${idx}`, 'typescript', 'open-source'],
        isArchived: false,
        totalCommits: 0,
        collaboratorCount: 1,
        languages: [{ name: 'TypeScript', color: '#3178c6', size: 10000 }],
      })),
    };

    const craft = evaluateCraftBadges(profile);
    expect(craft.every((badge) => badge.unlocked)).toBe(true);
    expect(craft.find((b) => b.id === 'liveShipper')?.statLabel).toBe('16 live sites');
    expect(craft.find((b) => b.id === 'openSourceCitizen')?.statLabel).toBe('16 licensed repos');
    expect(craft.find((b) => b.id === 'activeFleet')?.statLabel).toBe('16 active repos');
    expect(craft.find((b) => b.id === 'topicTagger')?.statLabel).toBe('18 topics');

    const all = evaluateAllBadges(profile);
    expect(all.find((b) => b.id === 'githubVeteran')?.unlocked).toBe(true);
    expect(all.find((b) => b.id === 'prolificBuilder')?.statLabel).toBe('30 public repos');
    expect(all.find((b) => b.id === 'forkMagnet')?.statLabel).toBe('120 total forks');
    expect(all.find((b) => b.id === 'stargazer')?.statLabel).toBe('320 starred');
    expect(all.find((b) => b.id === 'stackSpecialist')?.statLabel).toBe('16 TypeScript repos');
  });

  it('rejects low-star licensed repos, sparse topics, and under-15 specialist repos', () => {
    const recentIso = new Date(Date.now() - 5 * 86400000).toISOString();
    const lowQualityProfile: DeveloperProfile = {
      ...emptyProfile,
      username: 'starter',
      accountCreatedAt: new Date(Date.now() - 3 * 365 * 86400000).toISOString(),
      repositoryCount: 12,
      totalForks: 10,
      starredCount: 40,
      repositories: Array.from({ length: 10 }, (_, idx) => ({
        name: `empty-${idx}`,
        stars: 1,
        forks: 1,
        diskUsage: 10,
        primaryLanguage: 'TypeScript',
        createdAt: '2020-01-01T00:00:00Z',
        pushedAt: recentIso,
        homepage: null,
        licenseSpdxId: 'MIT',
        topics: idx === 0 ? Array.from({ length: 18 }, (_unused, t) => `tag-${t}`) : [],
        isArchived: false,
        totalCommits: 0,
        collaboratorCount: 1,
        languages: [{ name: 'TypeScript', color: '#3178c6', size: 1000 }],
      })),
    };

    const all = evaluateAllBadges(lowQualityProfile);
    expect(all.find((b) => b.id === 'openSourceCitizen')?.unlocked).toBe(false);
    expect(all.find((b) => b.id === 'longTermMaintainer')?.unlocked).toBe(false);
    expect(all.find((b) => b.id === 'topicTagger')?.unlocked).toBe(false);
    expect(all.find((b) => b.id === 'stackSpecialist')?.unlocked).toBe(false);
    expect(all.find((b) => b.id === 'githubVeteran')?.unlocked).toBe(false);
    expect(all.find((b) => b.id === 'prolificBuilder')?.unlocked).toBe(false);
    expect(all.find((b) => b.id === 'forkMagnet')?.unlocked).toBe(false);
    expect(all.find((b) => b.id === 'stargazer')?.unlocked).toBe(false);
  });

  it('stays locked on empty profiles without crashing', () => {
    const craft = evaluateCraftBadges(emptyProfile);
    expect(craft.every((badge) => !badge.unlocked)).toBe(true);
  });
});
