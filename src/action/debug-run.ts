import { run } from './index.js';
import * as core from '@actions/core';

async function debug(): Promise<void> {
  core.info('Starting local debug run...');

  if (!process.env.GITHUB_TOKEN) {
    core.error('Missing GITHUB_TOKEN environment variable.');
    process.exit(1);
  }

  process.env.INPUT_GITHUB_TOKEN = process.env.GITHUB_TOKEN;
  process.env.DRY_RUN = 'true';

  try {
    await run();
    core.info('Debug run completed successfully.');
  } catch {
    core.error('Debug run failed.');
  }
}

void debug();
