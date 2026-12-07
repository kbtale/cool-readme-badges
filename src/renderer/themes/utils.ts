import type { BadgeProgress, BadgeTier } from '../../calculators/types.js';
import type { BadgeRenderContext } from './types.js';
import { isMetallicTier, type MetallicTier } from './tierMaterials.js';

export function escapeSvgText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function truncateText(value: string, maxChars: number): string {
  if (value.length <= maxChars) return value;
  return `${value.slice(0, Math.max(1, maxChars - 3))}...`;
}

export function getTierColorVar(tier: BadgeTier | null): string {
  if (!tier) return 'var(--badge-locked-text)';
  if (tier === 'base') return 'var(--badge-muted)';
  return `var(--tier-${tier})`;
}

export function formatTierLabel(tier: BadgeTier | null): string {
  return tier ? tier.toUpperCase() : 'LOCKED';
}

export function getProgressRatio(progress: BadgeProgress): number {
  if (progress.target <= 0) return 0;
  return Math.max(0, Math.min(1, progress.current / progress.target));
}

export function hasOwnKey(record: object, key: string): boolean {
  return Object.hasOwn(record, key);
}

export function getOwn<T>(record: Record<string, T>, key: string): T | undefined {
  return Object.hasOwn(record, key) ? record[key] : undefined;
}

export function lookupIcon<T>(icons: Record<string, T>, id: string): T {
  const matched = getOwn(icons, id) ?? getOwn(icons, 'starMagnet');
  if (matched !== undefined) return matched;
  throw new Error(`Missing icon artwork for "${id}"`);
}

export function resolveActiveTier(ctx: BadgeRenderContext): MetallicTier | null {
  return ctx.showTiers && ctx.unlocked && isMetallicTier(ctx.tier) && !ctx.hasCustomBg
    ? ctx.tier
    : null;
}
