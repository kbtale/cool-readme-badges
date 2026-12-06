import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  injectReadmeBadges,
  removeReadmeBadges,
  parseReadmeBadgeConfig,
  updateReadmeFile,
  BADGES_START_MARKER,
  BADGES_END_MARKER,
} from '../readme.js';
import {
  buildBadgesMarkdown,
  generateIndividualSVGs,
  README_BADGES_COMMENT,
  README_BADGES_REPO_URL,
  README_BADGES_TITLE,
} from '../../renderer/index.js';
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
    expect(result.content).toContain(README_BADGES_COMMENT);
    expect(result.content).toContain('<h2 align="center">');
    expect(result.content).toContain(`<a href="${README_BADGES_REPO_URL}" title="Cool Readme Badges">`);
    expect(result.content).toContain(`alt="${README_BADGES_TITLE}"`);
    expect(result.content).toContain('<img src="./badges.svg" alt="GitHub Achievement Badges" />');
    expect(result.content).toBe(
      `# Profile\n\n${BADGES_START_MARKER}\n${snippet}\n${BADGES_END_MARKER}\n\nFooter`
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
    expect(files['starMagnet.svg']).toContain('viewBox="0 0 140 164"');
    expect(files['starMagnet.svg']).toContain('Star Magnet');
    expect(files['starMagnet.svg']).toContain('101 total stars');
    expect(files['starMagnet.svg']).toContain('--t-bronze-mid');

    const md = buildBadgesMarkdown('individual', 'badges', ['starMagnet']);
    expect(md).toContain(README_BADGES_COMMENT);
    expect(md).toContain(`<a href="${README_BADGES_REPO_URL}" title="Cool Readme Badges">`);
    expect(md).toContain(`alt="${README_BADGES_TITLE}"`);
    expect(md).toContain('<p align="center">\n  <img src="./badges/starMagnet.svg" alt="Star Magnet" />\n</p>');
  });

  it('supports top and after-heading placement, embedded config parsing, replaceOnly, and clean removal', () => {
    const snippet = '![GitHub Achievement Badges](./badges.svg)';
    const original = '# Hi, I am kbtale\n\nBuilding developer tools.\n';

    const afterHeading = injectReadmeBadges(original, snippet, {
      placement: 'after-heading',
      config: { theme: 'clay', colorMode: 'dark', placement: 'after-heading' },
    });
    expect(afterHeading.content).toContain('# Hi, I am kbtale\n\n<!-- COOL-BADGES:START');
    expect(afterHeading.content).toContain('Building developer tools.');
    expect(parseReadmeBadgeConfig(afterHeading.content)).toEqual({
      theme: 'clay',
      colorMode: 'dark',
      placement: 'after-heading',
    });

    const atTop = injectReadmeBadges(original, snippet, { placement: 'top' });
    expect(atTop.content.startsWith(BADGES_START_MARKER)).toBe(true);

    const skipped = injectReadmeBadges(original, snippet, { replaceOnly: true });
    expect(skipped.updated).toBe(false);
    expect(skipped.content).toBe(original);

    const removed = removeReadmeBadges(afterHeading.content);
    expect(removed.removed).toBe(true);
    expect(removed.content).toBe('# Hi, I am kbtale\n\nBuilding developer tools.\n');
  });
});
