import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/action/main.ts',
  },
  format: ['esm'],
  target: 'node20',
  platform: 'node',
  splitting: false,
  minify: true,
  clean: true,
  noExternal: [/.*/],
  banner: {
    js: 'import { createRequire as __createRequire } from "node:module"; const require = __createRequire(import.meta.url);',
  },
});
