import { defineConfig } from 'tsup';

const sharedConfig = {
  format: ['esm'] as ['esm'],
  target: 'node20' as const,
  platform: 'node' as const,
  splitting: false,
  minify: true,
  noExternal: [/.*/],
};

export default defineConfig([
  {
    ...sharedConfig,
    entry: {
      index: 'src/action/main.ts',
    },
    clean: false,
    banner: {
      js: 'import { createRequire as __createRequire } from "node:module"; const require = __createRequire(import.meta.url);',
    },
  },
  {
    ...sharedConfig,
    entry: {
      cli: 'src/cli/main.ts',
    },
    clean: false,
    banner: {
      js: '#!/usr/bin/env node\nimport { createRequire as __createRequire } from "node:module"; const require = __createRequire(import.meta.url);',
    },
  },
]);
