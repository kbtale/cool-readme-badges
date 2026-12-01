import type { DeveloperProfile } from '../fetcher/types.js';

export interface CollaborationBadgeResult {
  mergeMaster: boolean;
  hawkEye: boolean;
  bugHunter: boolean;
  necromancer: boolean;
  teamPlayer: boolean;
  explorer: boolean;
}

export function calculateCollaborationBadges(profile: DeveloperProfile): CollaborationBadgeResult {
  const {
    totalMergedPRs,
    totalReviews,
    totalClosedIssues,
    latestIssues,
    contributedRepos,
  } = profile;

  const isMergeMaster = totalMergedPRs >= 50;
  const isHawkEye = totalReviews >= 50;
  const isBugHunter = totalClosedIssues >= 50;

  let isNecromancer = false;

  for (const issue of latestIssues) {
    if (issue.closedAt) {
      const createdMs = new Date(issue.createdAt).getTime();
      const closedMs = new Date(issue.closedAt).getTime();
      if (Number.isNaN(createdMs) || Number.isNaN(closedMs)) {
        continue;
      }
      const diffDays = (closedMs - createdMs) / (1000 * 60 * 60 * 24);
      if (diffDays >= 365) {
        isNecromancer = true;
        break;
      }
    }
  }

  let isTeamPlayer = false;
  const uniqueExternalRepos = new Set<string>();
  const normalizedUsername = profile.username.toLowerCase();

  for (const repo of contributedRepos) {
    if (repo.collaboratorCount >= 10) {
      isTeamPlayer = true;
    }

    const isExternal = repo.isFork || repo.owner.toLowerCase() !== normalizedUsername;
    if (isExternal) {
      const repoKey = (repo.nameWithOwner || repo.owner).toLowerCase();
      if (repoKey) {
        uniqueExternalRepos.add(repoKey);
      }
    }
  }

  const isExplorer = uniqueExternalRepos.size >= 10;

  return {
    mergeMaster: isMergeMaster,
    hawkEye: isHawkEye,
    bugHunter: isBugHunter,
    necromancer: isNecromancer,
    teamPlayer: isTeamPlayer,
    explorer: isExplorer,
  };
}
