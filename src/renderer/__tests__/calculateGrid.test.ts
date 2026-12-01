import { describe, it, expect } from 'vitest';
import { calculateGrid } from '../calculateGrid.js';

describe('Grid Calculation Engine', () => {
  it('returns empty dimensions for zero earned badges', () => {
    const result = calculateGrid([]);
    expect(result.width).toBe(0);
    expect(result.height).toBe(0);
    expect(result.badges.length).toBe(0);
  });

  it('calculates layout for exactly 4 badges (1 full row)', () => {
    const keys = ['nightOwl', 'earlyBird', 'weekendWarrior', 'marathoner'];
    const result = calculateGrid(keys);

    expect(result.badges.length).toBe(4);
    expect(result.badges[0]!.x).toBe(0);
    expect(result.badges[0]!.y).toBe(0);
    expect(result.badges[3]!.x).toBe(660);
    expect(result.badges[3]!.y).toBe(0);
    expect(result.width).toBe(860);
    expect(result.height).toBe(100);
  });

  it('centers the second row if it is incomplete (e.g., 6 items total)', () => {
    const keys = ['nightOwl', 'earlyBird', 'weekendWarrior', 'marathoner', 'sprinter', 'polyglot'];
    const result = calculateGrid(keys);

    expect(result.badges.length).toBe(6);
    expect(result.badges[4]!.x).toBe(220);
    expect(result.badges[4]!.y).toBe(120);
    expect(result.width).toBe(860);
    expect(result.height).toBe(220);
  });

  it('filters out invalid registry keys', () => {
    const keys = ['nightOwl', 'invalidKey'];
    const result = calculateGrid(keys);

    expect(result.badges.length).toBe(1);
    expect(result.badges[0]!.id).toBe('nightOwl');
  });

  it('clamps non-positive columns to 1 and deduplicates badge IDs', () => {
    const result = calculateGrid(['nightOwl', 'nightOwl', 'earlyBird'], {
      badgeWidth: 200,
      badgeHeight: 100,
      gap: 20,
      columns: 0,
    });

    expect(result.badges).toHaveLength(2);
    expect(result.width).toBe(200);
    expect(result.height).toBe(220);
  });
});
