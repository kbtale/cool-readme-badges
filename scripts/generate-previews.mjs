import { execFileSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';

const assetsDir = path.resolve('assets');
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

const previews = [
  { file: 'preview-clay-dark.svg', theme: 'clay', mode: 'dark', max: '8' },
  { file: 'preview-clay-light.svg', theme: 'clay', mode: 'light', max: '8' },
  { file: 'preview-sticker-dark.svg', theme: 'sticker', mode: 'dark', max: '8' },
  { file: 'preview-sticker-light.svg', theme: 'sticker', mode: 'light', max: '8' },
  { file: 'preview-basic-dark.svg', theme: 'basic', mode: 'dark', max: '8' },
  { file: 'preview-basic-light.svg', theme: 'basic', mode: 'light', max: '8' },
  { file: 'preview-minimal-dark.svg', theme: 'minimal', mode: 'dark', max: '8' },
  { file: 'preview-retro-pixel-dark.svg', theme: 'retro-pixel', mode: 'dark', max: '8' },
  { file: 'preview-high-contrast-dark.svg', theme: 'high-contrast', mode: 'dark', max: '8' },
  { file: 'preview-characters-dark.svg', theme: 'characters', mode: 'dark', max: '8' },
  { file: 'preview-blueprint-dark.svg', theme: 'blueprint', mode: 'dark', max: '8' },
];

for (const item of previews) {
  const outPath = path.join(assetsDir, item.file);
  execFileSync(
    process.execPath,
    [
      path.resolve('dist/cli.js'),
      '--demo',
      'all',
      '--theme',
      item.theme,
      '--mode',
      item.mode,
      '--sort',
      'tier',
      '--max',
      item.max,
      '--columns',
      '4',
      '--out',
      outPath,
    ],
    { stdio: 'inherit' }
  );
}

const badgesDir = path.join(assetsDir, 'badges');
execFileSync(
  process.execPath,
  [
    path.resolve('dist/cli.js'),
    '--demo',
    'all',
    '--theme',
    'clay',
    '--mode',
    'auto',
    '--output-mode',
    'individual',
    '--out',
    badgesDir,
  ],
  { stdio: 'inherit' }
);
