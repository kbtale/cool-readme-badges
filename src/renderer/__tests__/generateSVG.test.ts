import { describe, it, expect } from 'vitest';
import { generateSVG } from '../generateSVG.js';

describe('SVG Template Injector', () => {
  it('generates an empty state graphic when no badges are earned', () => {
    const svg = generateSVG([]);
    expect(svg).toContain('<svg');
    expect(svg).toContain('No badges yet');
    expect(svg).toContain('viewBox="0 0 200 100"');
  });

  it('injects the basic theme graphic by default', () => {
    const svg = generateSVG(['nightOwl']);
    expect(svg).toContain('fill="gray"');
  });

  it('injects the requested theme graphic when themeName is provided', () => {
    const svg = generateSVG(['nightOwl'], 'basic');
    expect(svg).toContain('fill="gray"');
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

  it('calculates the root viewBox dynamically from the 4-column grid engine', () => {
    const keys = ['nightOwl', 'earlyBird', 'weekendWarrior', 'marathoner', 'sprinter', 'polyglot'];
    const svg = generateSVG(keys);

    expect(svg).toContain('viewBox="0 0 860 220"');
  });

  it('injects CSS variables into the style block', () => {
    const svg = generateSVG(['nightOwl'], 'basic', 'dark');
    expect(svg).toContain('--badge-bg: #0d1117');
    expect(svg).toContain('--badge-text: #c9d1d9');
  });
});
