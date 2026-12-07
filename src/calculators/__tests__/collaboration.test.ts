import { describe, it, expect } from 'vitest';
import { evaluateCollaborationBadges } from '../collaboration.js';
import { emptyProfile, necromancerProfile } from '../../__tests__/mocks/profiles.js';
import type { BadgeEvaluation } from '../types.js';

function isUnlocked(badges: BadgeEvaluation[], id: string): boolean {
  return badges.find((b) => b.id === id)?.unlocked ?? false;
}

describe('Collaboration Badges', () => {
  it('should award Merge Master for 50+ merged PRs', () => {
    const result = evaluateCollaborationBadges({ ...emptyProfile, totalMergedPRs: 50 });
    expect(isUnlocked(result, 'mergeMaster')).toBe(true);
  });

  it('should award Hawk Eye for 50+ reviews', () => {
    const result = evaluateCollaborationBadges({ ...emptyProfile, totalReviews: 50 });
    expect(isUnlocked(result, 'hawkEye')).toBe(true);
  });

  it('should award Bug Hunter for 50+ closed issues', () => {
    const result = evaluateCollaborationBadges({ ...emptyProfile, totalClosedIssues: 50 });
    expect(isUnlocked(result, 'bugHunter')).toBe(true);
  });

  it('should award Necromancer for long-resolved issues', () => {
    expect(isUnlocked(evaluateCollaborationBadges(necromancerProfile), 'necromancer')).toBe(true);
  });

  it('should award Team Player for contributions to large teams', () => {
    const result = evaluateCollaborationBadges({
      ...emptyProfile,
      contributedRepos: [{ isFork: false, owner: 'org', collaboratorCount: 10 }],
    });
    expect(isUnlocked(result, 'teamPlayer')).toBe(true);
  });

  it('should award Explorer for 10 unique external repo contributions', () => {
    const result = evaluateCollaborationBadges({
      ...emptyProfile,
      contributedRepos: Array.from({ length: 10 }, (_, i) => ({
        isFork: false,
        owner: `otheruser${i}`,
        collaboratorCount: 1,
      })),
    });
    expect(isUnlocked(result, 'explorer')).toBe(true);
  });

  it('should count multiple distinct repos from the same external owner using nameWithOwner', () => {
    const result = evaluateCollaborationBadges({
      ...emptyProfile,
      username: 'DevUser',
      contributedRepos: Array.from({ length: 10 }, (_, i) => ({
        nameWithOwner: `acme-org/repo-${i}`,
        isFork: false,
        owner: 'acme-org',
        collaboratorCount: 2,
      })),
    });
    expect(isUnlocked(result, 'explorer')).toBe(true);
  });

  it('should exclude own non-fork repos case-insensitively when counting Explorer', () => {
    const result = evaluateCollaborationBadges({
      ...emptyProfile,
      username: 'DevUser',
      contributedRepos: Array.from({ length: 10 }, (_, i) => ({
        nameWithOwner: `devuser/repo-${i}`,
        isFork: false,
        owner: 'devuser',
        collaboratorCount: 1,
      })),
    });
    expect(isUnlocked(result, 'explorer')).toBe(false);
  });

  it('should ignore invalid issue dates in Necromancer', () => {
    const result = evaluateCollaborationBadges({
      ...emptyProfile,
      latestIssues: [{ createdAt: 'invalid', closedAt: 'also-invalid' }],
    });
    expect(isUnlocked(result, 'necromancer')).toBe(false);
  });
});
