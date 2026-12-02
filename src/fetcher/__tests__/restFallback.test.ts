import { describe, it, expect } from 'vitest';
import { mapRestDataToProfile } from '../restFallback.js';
import { evaluateAllBadges } from '../../calculators/index.js';

describe('Public REST Fallback Mapper', () => {
  it('maps public GitHub REST user, repos, and events into a valid DeveloperProfile', () => {
    const profile = mapRestDataToProfile(
      {
        login: 'octodev',
        followers: 120,
        following: 80,
        location: 'Toronto',
        public_repos: 15,
      },
      [
        {
          name: 'fast-lib',
          full_name: 'octodev/fast-lib',
          fork: false,
          stargazers_count: 250,
          forks_count: 20,
          size: 30,
          language: 'TypeScript',
          created_at: '2025-01-01T00:00:00Z',
          archived: false,
        },
        {
          name: 'forked-repo',
          full_name: 'octodev/forked-repo',
          fork: true,
          stargazers_count: 999,
          forks_count: 100,
          size: 200,
          language: 'Rust',
          created_at: '2024-01-01T00:00:00Z',
          archived: false,
        },
      ],
      [
        {
          type: 'PushEvent',
          created_at: '2025-02-01T06:00:00Z',
          repo: { name: 'external-org/tool' },
          payload: { commits: [{ sha: 'abc' }, { sha: 'def' }] },
        },
      ]
    );

    expect(profile.username).toBe('octodev');
    expect(profile.totalStars).toBe(250);
    expect(profile.repositories).toHaveLength(1);
    expect(profile.commitTimes).toHaveLength(2);
    expect(profile.contributedRepos).toHaveLength(1);
    expect(profile.contributedRepos[0]?.nameWithOwner).toBe('external-org/tool');

    const evaluations = evaluateAllBadges(profile);
    expect(evaluations.find((b) => b.id === 'starMagnet')?.unlocked).toBe(true);
    expect(evaluations.find((b) => b.id === 'socialButterfly')?.unlocked).toBe(true);
    expect(evaluations.find((b) => b.id === 'codeDiet')?.unlocked).toBe(true);
  });
});
