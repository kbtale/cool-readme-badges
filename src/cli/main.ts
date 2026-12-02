import { runCli } from './index.js';

runCli(process.argv.slice(2)).catch((error: unknown) => {
  const message = error instanceof Error ? error.message : 'Unexpected CLI error';
  process.stderr.write(`Error: ${message}\n`);
  process.exit(1);
});
