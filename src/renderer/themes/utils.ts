import type { BadgeProgress, BadgeTier } from '../../calculators/types.js';

export function escapeSvgText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function truncateText(value: string, maxChars: number): string {
  if (value.length <= maxChars) {
    return value;
  }
  return `${value.slice(0, Math.max(1, maxChars - 3))}...`;
}

export function getTierColorVar(tier: BadgeTier | null): string {
  if (!tier) return 'var(--badge-locked-text)';
  if (tier === 'base') return 'var(--badge-muted)';
  return `var(--tier-${tier})`;
}

export function formatTierLabel(tier: BadgeTier | null): string {
  if (!tier) return 'LOCKED';
  return tier.toUpperCase();
}

export function getProgressRatio(progress: BadgeProgress): number {
  if (progress.target <= 0) return 0;
  return Math.max(0, Math.min(1, progress.current / progress.target));
}
