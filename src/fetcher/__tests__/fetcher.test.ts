import { describe, it, expect, vi } from 'vitest';
import { USER_DATA_QUERY, fetchUserData, parseGithubData } from '../index.js';
import type { RawGithubResponse } from '../types.js';

describe('GitHub Fetcher & Parser', () => {
  it('queries publicly readable mentionableUsers and required repository fields without collaborators', () => {
    expect(USER_DATA_QUERY).not.toContain('collaborators');
    expect(USER_DATA_QUERY).toContain('mentionableUsers');
    expect(USER_DATA_QUERY).toContain('nameWithOwner');
    expect(USER_DATA_QUERY).toContain('createdAt');
    expect(USER_DATA_QUERY).toContain('isArchived');
    expect(USER_DATA_QUERY).toContain('defaultBranchRef');
  });

  it('throws a clear error when GitHub returns a null user', () => {
    const nullResponse = { user: null } as unknown as RawGithubResponse;
    expect(() => parseGithubData('ghost-user', nullResponse)).toThrow(
      'User "ghost-user" not found on GitHub'
    );
  });

  it('filters null nodes and extracts mentionableUsers and nameWithOwner safely', () => {
    const rawData = {
      user: {
        followers: { totalCount: 12 },
        following: { totalCount: 8 },
        location: 'Toronto',
        contributionsCollection: {
          totalCommitContributions: 40,
          totalIssueContributions: 5,
          totalPullRequestContributions: 10,
          totalPullRequestReviewContributions: 15,
          contributionCalendar: {
            totalContributions: 70,
            weeks: [
              {
                contributionDays: [
                  { contributionCount: 5, weekday: 1, date: '2025-01-06' },
                ],
              },
            ],
          },
          commitContributionsByRepository: [
            null,
            {
              contributions: {
                nodes: [null, { occurredAt: '2025-01-06T02:00:00Z' }],
              },
            },
          ],
        },
        pullRequests: { totalCount: 12 },
        mergedPullRequests: { totalCount: 9 },
        issues: { totalCount: 7 },
        closedIssues: { totalCount: 6 },
        latestIssues: {
          nodes: [
            null,
            { createdAt: '2024-01-01T00:00:00Z', closedAt: '2025-02-01T00:00:00Z' },
          ],
        },
        repositoriesContributedTo: {
          nodes: [
            null,
            {
              nameWithOwner: 'org/project-a',
              isFork: false,
              owner: { login: 'org' },
              mentionableUsers: { totalCount: 14 },
            },
          ],
        },
        repositories: {
          totalCount: 1,
          nodes: [
            null,
            {
              name: 'cool-repo',
              stargazerCount: 200,
              forkCount: 25,
              diskUsage: 35,
              primaryLanguage: { name: 'TypeScript' },
              createdAt: '2024-06-01T00:00:00Z',
              isArchived: true,
              mentionableUsers: { totalCount: 1 },
              defaultBranchRef: {
                target: {
                  history: { totalCount: 620 },
                },
              },
              languages: {
                edges: [
                  null,
                  { size: 5000, node: { name: 'TypeScript', color: '#3178c6' } },
                ],
              },
            },
          ],
        },
      },
    } as unknown as RawGithubResponse;

    const profile = parseGithubData('devuser', rawData);

    expect(profile.commitTimes).toEqual(['2025-01-06T02:00:00Z']);
    expect(profile.latestIssues).toHaveLength(1);
    expect(profile.contributedRepos).toEqual([
      {
        nameWithOwner: 'org/project-a',
        isFork: false,
        owner: 'org',
        collaboratorCount: 14,
      },
    ]);
    expect(profile.repositories).toHaveLength(1);
    expect(profile.repositories[0]?.createdAt).toBe('2024-06-01T00:00:00Z');
    expect(profile.repositories[0]?.isArchived).toBe(true);
    expect(profile.repositories[0]?.totalCommits).toBe(620);
    expect(profile.repositories[0]?.collaboratorCount).toBe(1);
  });

  it('returns partial user data when GraphQL includes field-level integration errors', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          data: {
            user: {
              followers: { totalCount: 5 },
              following: { totalCount: 3 },
              location: null,
              contributionsCollection: {
                totalCommitContributions: 10,
                totalIssueContributions: 0,
                totalPullRequestContributions: 0,
                totalPullRequestReviewContributions: 0,
                contributionCalendar: { totalContributions: 10, weeks: [] },
                commitContributionsByRepository: [],
              },
              pullRequests: { totalCount: 0 },
              mergedPullRequests: { totalCount: 0 },
              issues: { totalCount: 0 },
              closedIssues: { totalCount: 0 },
              latestIssues: { nodes: [] },
              repositoriesContributedTo: { nodes: [] },
              repositories: { totalCount: 0, nodes: [] },
            },
          },
          errors: [
            {
              type: 'FORBIDDEN',
              message: 'Resource not accessible by integration',
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    try {
      const result = await fetchUserData('ghs_mock_token', 'devuser');
      expect(result.user?.followers.totalCount).toBe(5);
    } finally {
      fetchMock.mockRestore();
    }
  });
});
