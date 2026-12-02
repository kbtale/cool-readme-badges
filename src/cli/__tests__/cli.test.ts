import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { parseCliArgs, runCli } from '../index.js';
import { DEMO_PROFILE_KEYS, DEMO_PROFILES } from '../../fetcher/demoProfiles.js';
import { evaluateAllBadges } from '../../calculators/index.js';

describe('Local CLI & Demo Profiles', () => {
  it('provides 4 deterministic demo profiles with full showcase unlocking all 20 badges', () => {
    expect(DEMO_PROFILE_KEYS).toEqual(['indie', 'maintainer', 'polyglot', 'all']);

    const allEvaluations = evaluateAllBadges(DEMO_PROFILES.all.profile);
    const unlockedCount = allEvaluations.filter((b) => b.unlocked).length;
    expect(unlockedCount).toBe(20);
  });

  it('parses CLI flags accurately and rejects unknown options', () => {
    const parsed = parseCliArgs([
      '--demo',
      'polyglot',
      '--theme',
      'retro-pixel',
      '--mode',
      'auto',
      '--columns',
      '3',
      '--show-locked',
      '--sort',
      'tier',
      '--max',
      '8',
      '--out',
      'out.svg',
    ]);

    expect(parsed.demo).toBe('polyglot');
    expect(parsed.theme).toBe('retro-pixel');
    expect(parsed.mode).toBe('auto');
    expect(parsed.columns).toBe(3);
    expect(parsed.showLocked).toBe(true);
    expect(parsed.sort).toBe('tier');
    expect(parsed.max).toBe(8);
    expect(parsed.out).toBe('out.svg');

    expect(() => parseCliArgs(['--unknown'])).toThrow('Unknown option');
  });

  it('generates a grid SVG file from a built-in demo profile', async () => {
    const outFile = path.resolve('.tmp-cli-grid-test.svg');
    try {
      const code = await runCli([
        '--demo',
        'indie',
        '--theme',
        'minimal',
        '--mode',
        'light',
        '--out',
        outFile,
      ]);

      expect(code).toBe(0);
      expect(fs.existsSync(outFile)).toBe(true);
      const svg = fs.readFileSync(outFile, 'utf-8');
      expect(svg).toContain('<svg');
      expect(svg).toContain('--badge-bg: #ffffff');
    } finally {
      if (fs.existsSync(outFile)) {
        fs.unlinkSync(outFile);
      }
    }
  });

  it('generates individual SVG files when --output-mode individual is set', async () => {
    const outDir = path.resolve('.tmp-cli-individual-test');
    try {
      const code = await runCli([
        '--demo',
        'indie',
        '--output-mode',
        'individual',
        '--max',
        '2',
        '--out',
        outDir,
      ]);

      expect(code).toBe(0);
      const files = fs.readdirSync(outDir);
      expect(files).toHaveLength(2);
      expect(files.every((f) => f.endsWith('.svg'))).toBe(true);
    } finally {
      if (fs.existsSync(outDir)) {
        fs.rmSync(outDir, { recursive: true, force: true });
      }
    }
  });
});
