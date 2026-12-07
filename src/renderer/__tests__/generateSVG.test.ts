import { describe, it, expect } from 'vitest';
import { generateSVG, badgeRegistry, THEME_NAMES } from '../index.js';
import type { BadgeEvaluation, BadgeTier } from '../../calculators/types.js';

const ALL_BADGE_IDS = Object.keys(badgeRegistry);

function makeEvaluation(id: string, unlocked: boolean, tier: BadgeTier = 'obsidian'): BadgeEvaluation {
  if (unlocked) {
    return {
      id,
      category: 'temporal',
      unlocked: true,
      tier,
      statLabel: '42% peak',
      progress: { current: 50, target: 50 },
      score: 3500,
    };
  }
  return {
    id,
    category: 'temporal',
    unlocked: false,
    tier: null,
    statLabel: '12 / 50',
    progress: { current: 12, target: 50 },
    score: 240,
  };
}

describe('SVG Theme Renderer', () => {
  it('generates a themed empty state graphic when no badges are earned', () => {
    const svg = generateSVG([]);
    expect(svg).toContain('<svg');
    expect(svg).toContain('No badges unlocked yet');
    expect(svg).toContain('viewBox="0 0 240 100"');
  });

  it('renders cards across all 8 themes with material tier surfaces and stat labels without floating tier pills', () => {
    expect(THEME_NAMES).toEqual([
      'basic',
      'minimal',
      'retro-pixel',
      'high-contrast',
      'clay',
      'characters',
      'blueprint',
      'sticker',
    ]);
    expect(ALL_BADGE_IDS).toHaveLength(30);

    for (const themeName of THEME_NAMES) {
      const evaluations = ALL_BADGE_IDS.map((id) => makeEvaluation(id, true));
      const svg = generateSVG(evaluations, themeName, 'dark');

      expect(svg).toContain('<svg');
      expect(svg).not.toContain('<circle cx="50" cy="50" r="40"');
      expect(svg).not.toContain('<script');
      expect(svg).not.toContain('OBSIDIAN');
      expect(svg).not.toContain('GOLD');
      expect(svg).not.toContain('SILVER');
      expect(svg).not.toContain('BRONZE');
      expect(svg).toContain('--t-obsidian-mid: #190836');
      expect(svg).toContain('class="badge-stat"');
      expect(svg).not.toContain('L19.5,26.5');

      for (const id of ALL_BADGE_IDS) {
        expect(svg).toContain(`id="title-${id}"`);
        expect(svg).toContain(`id="desc-${id}"`);
      }
    }
  });

  it('supports dark, light, and auto color modes with prefers-color-scheme media query', () => {
    const darkSvg = generateSVG(['nightOwl'], 'basic', 'dark');
    expect(darkSvg).toContain('--badge-bg: #0d1117');
    expect(darkSvg).not.toContain('@media (prefers-color-scheme: dark)');

    const lightSvg = generateSVG(['nightOwl'], 'basic', 'light');
    expect(lightSvg).toContain('--badge-bg: #ffffff');

    const autoSvg = generateSVG(['nightOwl'], 'basic', 'auto');
    expect(autoSvg).toContain('--badge-bg: #ffffff');
    expect(autoSvg).toContain('@media (prefers-color-scheme: dark)');
    expect(autoSvg).toContain('--badge-bg: #0d1117');
  });

  it('renders muted square locked cards across all 4 themes', () => {
    for (const themeName of THEME_NAMES) {
      const svg = generateSVG([makeEvaluation('sprinter', false)], themeName, 'dark');
      expect(svg).toContain('var(--badge-locked-text)');
      expect(svg).not.toContain('OBSIDIAN');
    }
  });

  it('uses crispEdges pixel rendering in retro-pixel and pure black/white in high-contrast', () => {
    const pixelSvg = generateSVG([makeEvaluation('nightOwl', true)], 'retro-pixel', 'dark');
    expect(pixelSvg).toContain('shape-rendering="crispEdges"');
    expect(pixelSvg).toContain('NIGHT OWL');

    const hcDark = generateSVG([makeEvaluation('nightOwl', true)], 'high-contrast', 'dark');
    expect(hcDark).toContain('--badge-bg: #000000');
    expect(hcDark).toContain('--badge-text: #ffffff');

    const hcLight = generateSVG([makeEvaluation('nightOwl', true)], 'high-contrast', 'light');
    expect(hcLight).toContain('--badge-bg: #ffffff');
    expect(hcLight).toContain('--badge-text: #000000');
  });

  it('injects accessibility title and desc tags securely from badgeRegistry', () => {
    const svg = generateSVG(['earlyBird']);

    expect(svg).toContain('role="img"');
    expect(svg).toContain('aria-labelledby="title-earlyBird desc-earlyBird"');
    expect(svg).toContain('<title id="title-earlyBird">Early Bird</title>');
    expect(svg).toContain('<desc id="desc-earlyBird">20%+ commits between 05:00 and 08:00</desc>');
  });

  it('escapes XML special characters in badge descriptions', () => {
    const svg = generateSVG(['polyglot']);
    expect(svg).toContain('&gt;1%');
    expect(svg).not.toContain('>1%</desc>');
  });

  it('rejects invalid theme_config color strings to prevent CSS and SVG injection', () => {
    const svg = generateSVG(['nightOwl'], 'basic', 'dark', {
      bgColor: 'red; }</style><script>alert(1)</script>',
      textColor: '#123456',
      accentColor: 'javascript:alert(1)',
    });
    expect(svg).not.toContain('<script>');
    expect(svg).not.toContain('javascript:');
    expect(svg).toContain('--badge-bg: #0d1117');
    expect(svg).toContain('--badge-text: #123456');
    expect(svg).toContain('--badge-accent: #58a6ff');
  });

  it('renders sculpted 3D clay gradients with scoped IDs across all 20 badges', () => {
    const darkSvg = generateSVG(ALL_BADGE_IDS, 'clay', 'dark');
    const lightSvg = generateSVG(ALL_BADGE_IDS, 'clay', 'light');
    const singleSvg = generateSVG(['nightOwl'], 'clay', 'dark');

    expect(darkSvg).toContain('<radialGradient');
    expect(darkSvg).toContain('<linearGradient');
    expect(darkSvg).toContain('<clipPath');
    expect(lightSvg).toContain('--badge-bg: #f2ede4');

    const darkClass = (/class="(crb-[a-z0-9]+)"/.exec(darkSvg))?.[1];
    const lightClass = (/class="(crb-[a-z0-9]+)"/.exec(lightSvg))?.[1];
    const singleClass = (/class="(crb-[a-z0-9]+)"/.exec(singleSvg))?.[1];
    expect(darkClass).toBeDefined();
    expect(lightClass).toBeDefined();
    expect(singleClass).toBeDefined();
    expect(darkClass).not.toBe(lightClass);
    expect(darkClass).not.toBe(singleClass);
  });

  it('calculates the root viewBox dynamically and applies compact default display dimensions', () => {
    const keys = ['nightOwl', 'earlyBird', 'weekendWarrior', 'marathoner', 'sprinter', 'polyglot'];
    const svg = generateSVG(keys);

    expect(svg).toContain('viewBox="0 0 920 140"');
    expect(svg).toContain('width="702" height="107"');

    const fullScale = generateSVG(keys, 'clay', 'dark', undefined, {
      badgeWidth: 140,
      badgeHeight: 140,
      gap: 16,
      columns: 4,
      scale: 1,
    });
    expect(fullScale).toContain('viewBox="0 0 608 296"');
    expect(fullScale).toContain('width="608" height="296"');
  });

  it('toggles key metric captions and material tier surfaces via showStats and showTiers options', () => {
    const evals = [makeEvaluation('archivist', true)];
    const withBoth = generateSVG(evals, 'clay', 'light');
    const statsOnly = generateSVG(evals, 'clay', 'light', undefined, {
      badgeWidth: 140,
      badgeHeight: 140,
      gap: 16,
      columns: 4,
      showStats: true,
      showTiers: false,
    });
    const tiersOnly = generateSVG(evals, 'clay', 'light', undefined, {
      badgeWidth: 140,
      badgeHeight: 140,
      gap: 16,
      columns: 4,
      showStats: false,
      showTiers: true,
    });
    const neither = generateSVG(evals, 'clay', 'light', undefined, {
      badgeWidth: 140,
      badgeHeight: 140,
      gap: 16,
      columns: 4,
      showStats: false,
      showTiers: false,
    });

    expect(withBoth).toContain('viewBox="0 0 140 164"');
    expect(withBoth).toContain('42% peak');
    expect(withBoth).toContain('-obs-irid');
    expect(statsOnly).toContain('viewBox="0 0 140 164"');
    expect(statsOnly).toContain('42% peak');
    expect(statsOnly).not.toContain('-obs-irid');
    expect(tiersOnly).toContain('viewBox="0 0 140 140"');
    expect(tiersOnly).not.toContain('42% peak');
    expect(tiersOnly).toContain('-obs-irid');
    expect(neither).toContain('viewBox="0 0 140 140"');
    expect(neither).not.toContain('42% peak');
    expect(neither).not.toContain('-obs-irid');

    const baseEval = makeEvaluation('archivist', true, 'base');
    const baseSvg = generateSVG([baseEval], 'clay', 'light');
    expect(baseSvg).not.toContain('-obs-irid');
    expect(baseSvg).not.toContain('-ttex');
    expect(baseSvg).not.toContain('-trbg');
  });

  it('tracks explicit dataSource metadata across all 30 badges', () => {
    const entries = Object.values(badgeRegistry);
    const restCount = entries.filter((entry) => entry.dataSource === 'rest').length;
    const graphqlOnly = entries.filter((entry) => entry.dataSource === 'graphql-only').map((e) => e.id);

    expect(entries).toHaveLength(30);
    expect(restCount).toBe(18);
    expect(graphqlOnly.sort()).toEqual(['necromancer', 'soloArtist', 'teamPlayer']);
  });

  it('ignores Object.prototype keys like constructor and toString for theme and badge IDs', () => {
    const svgWithProtoTheme = generateSVG(['starMagnet'], 'constructor', 'dark');
    expect(svgWithProtoTheme).toContain('<svg');
    expect(svgWithProtoTheme).toContain('Star Magnet');

    const svgWithProtoBadge = generateSVG(['toString', 'constructor', 'starMagnet'], 'clay', 'dark');
    expect(svgWithProtoBadge).toContain('Star Magnet');
    expect(svgWithProtoBadge).not.toContain('title-toString');
    expect(svgWithProtoBadge).not.toContain('title-constructor');
  });
});
