import * as exec from '@actions/exec';
import * as core from '@actions/core';

export async function commitAndPush(filePaths: string | string[], message: string): Promise<void> {
  const paths = Array.isArray(filePaths) ? filePaths : [filePaths];
  if (paths.length === 0) {
    return;
  }

  core.info('Configuring git bot identity...');
  await exec.exec('git', ['config', 'user.name', 'github-actions[bot]']);
  await exec.exec('git', ['config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com']);

  core.info(`Staging ${paths.join(', ')}...`);
  await exec.exec('git', ['add', '--', ...paths]);

  const diffExitCode = await exec.exec('git', ['diff', '--cached', '--quiet', '--', ...paths], {
    ignoreReturnCode: true,
    silent: true,
  });

  if (diffExitCode === 0) {
    core.info('No changes detected in generated badge files. Skipping commit/push.');
    return;
  }

  if (diffExitCode !== 1) {
    throw new Error(`Unexpected git diff exit code: ${diffExitCode}`);
  }

  core.info('Changes detected. Committing and pushing...');
  await exec.exec('git', ['commit', '-m', message]);
  await exec.exec('git', ['push']);

  core.info('Successfully updated badges in repository.');
}
