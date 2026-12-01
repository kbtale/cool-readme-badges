import type { DeveloperProfile } from '../fetcher/types.js';

export interface MilestoneBadgeResult {
  starMagnet: boolean;
  trendSetter: boolean;
  socialButterfly: boolean;
  soloArtist: boolean;
  archivist: boolean;
}

export function calculateMilestoneBadges(profile: DeveloperProfile): MilestoneBadgeResult {
  const { totalStars, followers, following, repositories } = profile;

  const isStarMagnet = totalStars > 100;
  const isSocialButterfly = followers >= 50 && following >= 50;

  let isTrendSetter = false;
  let soloCommits = 0;
  let archivedCount = 0;

  const nowMs = Date.now();
  const msInMonth = 1000 * 60 * 60 * 24 * 30;

  for (const repo of repositories) {
    if (repo.stars >= 128) {
      const createdMs = new Date(repo.createdAt).getTime();
      if (!Number.isNaN(createdMs)) {
        let ageInMonths = (nowMs - createdMs) / msInMonth;
        if (ageInMonths < 1) {
          ageInMonths = 1;
        }
        const velocity = repo.stars / ageInMonths;
        if (velocity >= 128) {
          isTrendSetter = true;
        }
      }
    }

    if (repo.collaboratorCount <= 1) {
      soloCommits += repo.totalCommits;
    }

    if (repo.isArchived) {
      archivedCount++;
    }
  }

  return {
    starMagnet: isStarMagnet,
    trendSetter: isTrendSetter,
    socialButterfly: isSocialButterfly,
    soloArtist: soloCommits >= 500,
    archivist: archivedCount >= 5,
  };
}
