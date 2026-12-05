import { evaluateTemporalBadges } from './temporal.js';
import { evaluateLanguageBadges } from './language.js';
import { evaluateCollaborationBadges } from './collaboration.js';
import { evaluateMilestoneBadges } from './milestones.js';
import { evaluateCraftBadges } from './craft.js';
import type { DeveloperProfile } from '../fetcher/types.js';
import type { BadgeEvaluation } from './types.js';

export * from './types.js';
export * from './tiers.js';
export * from './temporal.js';
export * from './language.js';
export * from './collaboration.js';
export * from './milestones.js';
export * from './craft.js';

export function evaluateAllBadges(profile: DeveloperProfile): BadgeEvaluation[] {
  return [
    ...evaluateTemporalBadges(profile),
    ...evaluateLanguageBadges(profile),
    ...evaluateCollaborationBadges(profile),
    ...evaluateMilestoneBadges(profile),
    ...evaluateCraftBadges(profile),
  ];
}

export function calculateAllBadges(profile: DeveloperProfile): string[] {
  return evaluateAllBadges(profile)
    .filter((badge) => badge.unlocked)
    .map((badge) => badge.id);
}
