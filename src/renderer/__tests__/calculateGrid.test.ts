import { describe, it, expect } from 'vitest';
import { calculateGrid } from '../calculateGrid.js';

describe('Grid Calculation Engine', () => {
  it('returns empty dimensions for zero earned badges', () => {
    const result = calculateGrid([]);
    expect(result.width).toBe(0);
    expect(result.height).toBe(0);
    expect(result.badges.length).toBe(0);
  });

  it('calculates square layout for exactly 4 badges (1 full row)', () => {
    const keys = ['nightOwl', 'earlyBird', 'weekendWarrior', 'marathoner'];
    const result = calculateGrid(keys);

    expect(result.badges.length).toBe(4);
    expect(result.badges[0]!.x).toBe(0);
    expect(result.badges[0]!.y).toBe(0);
    expect(result.badges[3]!.x).toBe(468);
    expect(result.badges[3]!.y).toBe(0);
    expect(result.width).toBe(608);
    expect(result.height).toBe(140);
  });

  it('centers the second row if it is incomplete (e.g., 11 items at default 6 columns -> 6-5)', () => {
    const keys = [
      'nightOwl',
      'earlyBird',
      'weekendWarrior',
      'marathoner',
      'sprinter',
      'polyglot',
      'omniglot',
      'wordsmith',
      'codeDiet',
      'mergeMaster',
      'hawkEye',
    ];
    const result = calculateGrid(keys);

    expect(result.badges.length).toBe(11);
    expect(result.badges[5]!.x).toBe(780);
    expect(result.badges[5]!.y).toBe(0);
    expect(result.badges[6]!.x).toBe(78);
    expect(result.badges[6]!.y).toBe(156);
    expect(result.width).toBe(920);
    expect(result.height).toBe(296);
  });

  it('filters out invalid registry keys', () => {
    const keys = ['nightOwl', 'invalidKey'];
    const result = calculateGrid(keys);

    expect(result.badges.length).toBe(1);
    expect(result.badges[0]!.id).toBe('nightOwl');
  });

  it('clamps non-positive columns to 1 and deduplicates badge IDs', () => {
    const result = calculateGrid(['nightOwl', 'nightOwl', 'earlyBird'], {
      badgeWidth: 140,
      badgeHeight: 140,
      gap: 16,
      columns: 0,
    });

    expect(result.badges).toHaveLength(2);
    expect(result.width).toBe(140);
    expect(result.height).toBe(296);
  });
});
