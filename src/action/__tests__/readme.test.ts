import { describe, it, expect } from 'vitest';
import {
  injectReadmeBadges,
  BADGES_START_MARKER,
  BADGES_END_MARKER,
} from '../readme.js';
import { buildBadgesMarkdown, generateIndividualSVGs } from '../../renderer/index.js';
import { evaluateAllBadges } from '../../calculators/index.js';
import { starMagnetProfile } from '../../__tests__/mocks/profiles.js';

describe('README Marker Injection & Individual SVG Output', () => {
  it('replaces content strictly between start and end markers', () => {
    const readme = `# Profile\n\n${BADGES_START_MARKER}\nold content\n${BADGES_END_MARKER}\n\nFooter`;
    const snippet = buildBadgesMarkdown('grid', 'badges.svg', ['starMagnet']);
    const result = injectReadmeBadges(readme, snippet);

    expect(result.foundMarkers).toBe(true);
    expect(result.updated).toBe(true);
    expect(result.content).toBe(
      `# Profile\n\n${BADGES_START_MARKER}\n![GitHub Achievement Badges](./badges.svg)\n${BADGES_END_MARKER}\n\nFooter`
    );

    const secondPass = injectReadmeBadges(result.content, snippet);
    expect(secondPass.updated).toBe(false);
  });

  it('leaves README untouched when markers are missing', () => {
    const readme = '# Profile without markers\n';
    const result = injectReadmeBadges(readme, '![Badges](./badges.svg)');

    expect(result.foundMarkers).toBe(false);
    expect(result.updated).toBe(false);
    expect(result.content).toBe(readme);
  });

  it('generates individual SVG files and matching inline markdown', () => {
    const badges = evaluateAllBadges(starMagnetProfile).filter((b) => b.unlocked);
    const files = generateIndividualSVGs(badges, 'basic', 'dark');

    expect(Object.keys(files)).toEqual(['starMagnet.svg']);
    expect(files['starMagnet.svg']).toContain('<svg');
    expect(files['starMagnet.svg']).toContain('Star Magnet (bronze)');
    expect(files['starMagnet.svg']).toContain('101 total stars');

    const md = buildBadgesMarkdown('individual', 'badges', ['starMagnet']);
    expect(md).toBe('<img src="./badges/starMagnet.svg" alt="Star Magnet" />');
  });
});
