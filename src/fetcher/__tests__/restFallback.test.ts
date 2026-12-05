import { describe, it, expect } from 'vitest';
import { mapRestDataToProfile, parseLinkHeaderLastPage } from '../restFallback.js';
import { evaluateAllBadges } from '../../calculators/index.js';

describe('Public REST Fallback Mapper', () => {
  it('parses Link header last page for starred repository totals', () => {
    const header =
      '<https://api.github.com/user/1/starred?per_page=1&page=2>; rel="next", <https://api.github.com/user/1/starred?per_page=1&page=342>; rel="last"';
    expect(parseLinkHeaderLastPage(header)).toBe(342);
    expect(parseLinkHeaderLastPage(null)).toBeNull();
  });

  it('maps public GitHub REST user, repos, events, and search totals into a rich DeveloperProfile', () => {
    const recentIso = new Date(Date.now() - 4 * 86400000).toISOString();
    const profile = mapRestDataToProfile(
      {
        login: 'octodev',
        followers: 120,
        following: 80,
        location: 'Toronto',
        public_repos: 25,
        created_at: '2018-04-01T00:00:00Z',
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
          created_at: '2022-01-01T00:00:00Z',
          pushed_at: recentIso,
          homepage: 'https://fastlib.dev',
          license: { spdx_id: 'MIT' },
          topics: ['typescript', 'fast', 'library', 'web', 'oss'],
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
      ],
      {
        starredCount: 150,
        searchMergedPRs: 88,
        searchClosedIssues: 64,
        searchReviewedPRs: 55,
      }
    );

    expect(profile.username).toBe('octodev');
    expect(profile.totalStars).toBe(250);
    expect(profile.totalMergedPRs).toBe(88);
    expect(profile.totalClosedIssues).toBe(64);
    expect(profile.totalReviews).toBe(55);
    expect(profile.starredCount).toBe(150);
    expect(profile.repositories).toHaveLength(1);
    expect(profile.commitTimes).toHaveLength(2);
    expect(profile.contributedRepos).toHaveLength(1);
    expect(profile.contributedRepos[0]?.nameWithOwner).toBe('external-org/tool');

    const evaluations = evaluateAllBadges(profile);
    expect(evaluations.find((b) => b.id === 'starMagnet')?.unlocked).toBe(true);
    expect(evaluations.find((b) => b.id === 'socialButterfly')?.unlocked).toBe(true);
    expect(evaluations.find((b) => b.id === 'codeDiet')?.unlocked).toBe(true);
    expect(evaluations.find((b) => b.id === 'mergeMaster')?.unlocked).toBe(true);
    expect(evaluations.find((b) => b.id === 'bugHunter')?.unlocked).toBe(true);
    expect(evaluations.find((b) => b.id === 'hawkEye')?.unlocked).toBe(true);
    expect(evaluations.find((b) => b.id === 'githubVeteran')?.unlocked).toBe(true);
    expect(evaluations.find((b) => b.id === 'prolificBuilder')?.unlocked).toBe(true);
    expect(evaluations.find((b) => b.id === 'forkMagnet')?.unlocked).toBe(true);
    expect(evaluations.find((b) => b.id === 'stargazer')?.unlocked).toBe(true);
    expect(evaluations.find((b) => b.id === 'longTermMaintainer')?.unlocked).toBe(true);
    expect(evaluations.find((b) => b.id === 'topicTagger')?.unlocked).toBe(true);
  });
});
