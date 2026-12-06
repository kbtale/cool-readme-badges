import { badgeRegistry } from './badgeInfo.js';

export interface GridConfig {
  badgeWidth: number;
  badgeHeight: number;
  gap: number;
  columns: number;
  showStats?: boolean;
  showTiers?: boolean;
  scale?: number;
}

export const DEFAULT_GRID_CONFIG: GridConfig = {
  badgeWidth: 140,
  badgeHeight: 140,
  gap: 16,
  columns: 4,
};

export interface PositionedBadge {
  x: number;
  y: number;
  id: string;
}

export interface GridCalculationResult {
  width: number;
  height: number;
  badges: PositionedBadge[];
}

export function calculateGrid(
  earnedBadgeKeys: string[],
  config: GridConfig = DEFAULT_GRID_CONFIG
): GridCalculationResult {
  const badgeWidth = Math.max(1, config.badgeWidth);
  const badgeHeight = Math.max(1, config.badgeHeight);
  const gap = Math.max(0, config.gap);
  const columns = Math.max(1, Math.floor(config.columns));

  const seen = new Set<string>();
  const validBadgeIds: string[] = [];

  for (const key of earnedBadgeKeys) {
    if (badgeRegistry[key] !== undefined && !seen.has(key)) {
      seen.add(key);
      validBadgeIds.push(key);
    }
  }

  if (validBadgeIds.length === 0) {
    return { width: 0, height: 0, badges: [] };
  }

  const totalCount = validBadgeIds.length;
  const numRows = Math.ceil(totalCount / columns);
  const maxColsInAnyRow = Math.min(totalCount, columns);

  const totalWidth = maxColsInAnyRow * badgeWidth + Math.max(0, maxColsInAnyRow - 1) * gap;
  const totalHeight = numRows * badgeHeight + Math.max(0, numRows - 1) * gap;

  const positionedBadges: PositionedBadge[] = validBadgeIds.map((id, index) => {
    const rowIndex = Math.floor(index / columns);
    const colIndex = index % columns;

    const isLastRow = rowIndex === numRows - 1;
    const itemsInLastRow = totalCount % columns || columns;
    const isIncompleteLastRow = isLastRow && itemsInLastRow < columns;

    let x = colIndex * (badgeWidth + gap);
    const y = rowIndex * (badgeHeight + gap);

    if (isIncompleteLastRow) {
      const rowWidth = itemsInLastRow * badgeWidth + Math.max(0, itemsInLastRow - 1) * gap;
      const offset = (totalWidth - rowWidth) / 2;
      x += offset;
    }

    return { x, y, id };
  });

  return {
    width: totalWidth,
    height: totalHeight,
    badges: positionedBadges,
  };
}
