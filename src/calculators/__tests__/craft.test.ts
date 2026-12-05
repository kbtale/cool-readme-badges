import { describe, it, expect } from 'vitest';
import { evaluateAllBadges, evaluateCraftBadges } from '../index.js';
import { emptyProfile } from '../../__tests__/mocks/profiles.js';
import type { DeveloperProfile } from '../../fetcher/types.js';

describe('REST-Native Craft and Milestone Badges', () => {
  it('unlocks all ten REST-native badges with accurate stat labels', () => {
    const now = Date.now();
    const recentIso = new Date(now - 5 * 86400000).toISOString();

    const profile: DeveloperProfile = {
      ...emptyProfile,
      username: 'builder',
      accountCreatedAt: '2018-01-01T00:00:00Z',
      repositoryCount: 30,
      totalForks: 120,
      starredCount: 320,
      repositories: Array.from({ length: 6 }, (_, idx) => ({
        name: `project-${idx}`,
        stars: 20,
        forks: 20,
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
    expect(craft.find((b) => b.id === 'liveShipper')?.statLabel).toBe('6 live sites');
    expect(craft.find((b) => b.id === 'openSourceCitizen')?.statLabel).toBe('6 licensed repos');
    expect(craft.find((b) => b.id === 'activeFleet')?.statLabel).toBe('6 active repos');
    expect(craft.find((b) => b.id === 'topicTagger')?.statLabel).toBe('8 topics');

    const all = evaluateAllBadges(profile);
    expect(all.find((b) => b.id === 'githubVeteran')?.unlocked).toBe(true);
    expect(all.find((b) => b.id === 'prolificBuilder')?.statLabel).toBe('30 public repos');
    expect(all.find((b) => b.id === 'forkMagnet')?.statLabel).toBe('120 total forks');
    expect(all.find((b) => b.id === 'stargazer')?.statLabel).toBe('320 starred');
    expect(all.find((b) => b.id === 'stackSpecialist')?.statLabel).toBe('6 TypeScript repos');
  });

  it('stays locked on empty profiles without crashing', () => {
    const craft = evaluateCraftBadges(emptyProfile);
    expect(craft.every((badge) => !badge.unlocked)).toBe(true);
  });
});
