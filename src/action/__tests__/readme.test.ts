import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  injectReadmeBadges,
  updateReadmeFile,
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
    expect(result.appended).toBe(false);
    expect(result.updated).toBe(true);
    expect(result.content).toBe(
      `# Profile\n\n${BADGES_START_MARKER}\n![GitHub Achievement Badges](./badges.svg)\n${BADGES_END_MARKER}\n\nFooter`
    );

    const secondPass = injectReadmeBadges(result.content, snippet);
    expect(secondPass.updated).toBe(false);
  });

  it('auto-appends markers and badge snippet when markers are missing', () => {
    const readme = '# Profile without markers\n';
    const snippet = '![GitHub Achievement Badges](./badges.svg)';
    const result = injectReadmeBadges(readme, snippet);

    expect(result.foundMarkers).toBe(false);
    expect(result.appended).toBe(true);
    expect(result.updated).toBe(true);
    expect(result.content).toBe(
      `# Profile without markers\n\n${BADGES_START_MARKER}\n${snippet}\n${BADGES_END_MARKER}\n`
    );

    const secondPass = injectReadmeBadges(result.content, snippet);
    expect(secondPass.foundMarkers).toBe(true);
    expect(secondPass.appended).toBe(false);
    expect(secondPass.updated).toBe(false);
  });

  it('auto-creates README file with markers when file does not exist yet', () => {
    const tempReadme = path.resolve(process.cwd(), '.tmp-auto-created-readme.md');
    if (fs.existsSync(tempReadme)) {
      fs.unlinkSync(tempReadme);
    }

    try {
      const snippet = '![GitHub Achievement Badges](./badges.svg)';
      const result = updateReadmeFile(tempReadme, snippet);

      expect(result.updated).toBe(true);
      expect(result.appended).toBe(true);
      expect(fs.existsSync(tempReadme)).toBe(true);
      expect(fs.readFileSync(tempReadme, 'utf-8')).toBe(
        `${BADGES_START_MARKER}\n${snippet}\n${BADGES_END_MARKER}\n`
      );
    } finally {
      if (fs.existsSync(tempReadme)) {
        fs.unlinkSync(tempReadme);
      }
    }
  });

  it('generates individual SVG files and matching inline markdown', () => {
    const badges = evaluateAllBadges(starMagnetProfile).filter((b) => b.unlocked);
    const files = generateIndividualSVGs(badges, 'basic', 'dark');

    expect(Object.keys(files)).toEqual(['starMagnet.svg']);
    expect(files['starMagnet.svg']).toContain('<svg');
    expect(files['starMagnet.svg']).toContain('viewBox="0 0 140 140"');
    expect(files['starMagnet.svg']).toContain('Star Magnet');

    const md = buildBadgesMarkdown('individual', 'badges', ['starMagnet']);
    expect(md).toBe('<img src="./badges/starMagnet.svg" alt="Star Magnet" />');
  });
});
