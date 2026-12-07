import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as core from '@actions/core';
import * as exec from '@actions/exec';
import * as fs from 'node:fs';
import { run } from '../index.js';
import { commitAndPush } from '../git.js';
import * as fetcher from '../../fetcher/index.js';
import { emptyProfile } from '../../__tests__/mocks/profiles.js';

vi.mock('@actions/core', () => ({
  getInput: vi.fn(),
  info: vi.fn(),
  warning: vi.fn(),
  setOutput: vi.fn(),
  setFailed: vi.fn(),
}));

vi.mock('@actions/github', () => ({
  context: {
    repo: { owner: 'octocat', repo: 'octocat' },
  },
}));

vi.mock('@actions/exec', () => ({
  exec: vi.fn(),
}));

describe('Action Git Automation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('stages with double-dash separator and skips commit when cached diff is clean', async () => {
    vi.mocked(exec.exec).mockResolvedValue(0);

    await commitAndPush('badges.svg', 'chore(badges): update badges');

    expect(exec.exec).toHaveBeenCalledWith('git', ['add', '--', 'badges.svg']);
    expect(exec.exec).toHaveBeenCalledWith(
      'git',
      ['diff', '--cached', '--quiet', '--', 'badges.svg'],
      expect.objectContaining({ ignoreReturnCode: true })
    );
    expect(exec.exec).not.toHaveBeenCalledWith('git', ['commit', '-m', expect.any(String)]);
  });

  it('commits and pushes when cached diff detects changes', async () => {
    vi.mocked(exec.exec).mockImplementation((_cmd, args) => {
      if (args?.[0] === 'diff') {
        return Promise.resolve(1);
      }
      return Promise.resolve(0);
    });

    await commitAndPush('badges.svg', 'chore(badges): update badges');

    expect(exec.exec).toHaveBeenCalledWith('git', ['commit', '-m', 'chore(badges): update badges']);
    expect(exec.exec).toHaveBeenCalledWith('git', ['push']);
  });

  it('rethrows git errors without calling core.setFailed directly', async () => {
    vi.mocked(exec.exec).mockRejectedValueOnce(new Error('git failed'));

    await expect(commitAndPush('badges.svg', 'msg')).rejects.toThrow('git failed');
    expect(core.setFailed).not.toHaveBeenCalled();
  });
});

describe('Action Runner', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    delete process.env.DRY_RUN;
  });

  it('rejects output_path that escapes the workspace directory', async () => {
    const inputs: Record<string, string> = {
      github_token: 'test-token',
      username: 'octocat',
      output_path: '../outside.svg',
      theme: 'basic',
      color_mode: 'dark',
    };
    vi.mocked(core.getInput).mockImplementation((name) => inputs[name] ?? '');

    await run();

    expect(core.setFailed).toHaveBeenCalledWith(
      expect.stringContaining('output_path must stay inside the workspace')
    );
  });

  it('uses color_mode and skips git commit when commit_changes is false', async () => {
    const tempFile = '.tmp-action-test-badges.svg';
    const inputs: Record<string, string> = {
      github_token: 'test-token',
      username: 'octocat',
      output_path: tempFile,
      theme: 'basic',
      color_mode: 'light',
      columns: '3',
      commit_changes: 'false',
    };
    vi.mocked(core.getInput).mockImplementation((name) => inputs[name] ?? '');
    const emptyRaw: fetcher.RawGithubResponse = { user: null };
    vi.spyOn(fetcher, 'fetchUserData').mockResolvedValue(emptyRaw);
    vi.spyOn(fetcher, 'parseGithubData').mockReturnValue(emptyProfile);

    try {
      await run();

      expect(fs.existsSync(tempFile)).toBe(true);
      const writtenSvg = fs.readFileSync(tempFile, 'utf-8');
      expect(writtenSvg).toContain('--badge-bg: #ffffff');
      expect(exec.exec).not.toHaveBeenCalled();
      expect(core.setFailed).not.toHaveBeenCalled();
    } finally {
      if (fs.existsSync(tempFile)) {
        fs.unlinkSync(tempFile);
      }
    }
  });
});
