import {
  Check,
  Copy,
  ExternalLink,
  LoaderCircle,
  LogOut,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { Button } from '@ui-sdk/react/button';
import { Field, FieldLabel } from '@ui-sdk/react/field';
import { Input } from '@ui-sdk/react/input';
import { TabsPanel } from '@ui-sdk/react/tabs';
import { GithubMark, StarOnGithubLink } from './Brand.tsx';

const APP_BENEFITS = [
  'No workflow files added to your repo',
  'Automatic badges.svg and README.md injection',
  'Daily refresh with clean removal anytime',
];

export function ConnectedAppPanel({
  login,
  uninstallUrl,
  repoStars,
  isSyncingApp,
  isRemovingApp,
  onSync,
  onRemove,
  onLogout,
}: {
  login: string;
  uninstallUrl: string;
  repoStars: number | null;
  isSyncingApp: boolean;
  isRemovingApp: boolean;
  onSync: () => void;
  onRemove: () => void;
  onLogout: () => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 rounded-xl border border-[#e4e2dc] bg-[#faf9f6] px-4 py-2.5 text-xs">
        <span className="font-mono font-semibold text-[#111110]">{login}/{login}</span>
        <a
          href={`https://github.com/${encodeURIComponent(login)}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-[#0e7c66] hover:underline"
        >
          View profile
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>

      <Button
        onClick={onSync}
        disabled={isSyncingApp}
        className="cta-primary flex h-12 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold disabled:opacity-60"
      >
        {isSyncingApp ? (
          <>
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
            Updating README...
          </>
        ) : (
          <>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Save & update README now
          </>
        )}
      </Button>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#eceae3] bg-[#faf9f6] px-3.5 py-2.5 text-xs">
        <span className="font-medium text-[#5c5b57]">
          Like your new badges? Support the open-source repo.
        </span>
        <StarOnGithubLink repoStars={repoStars} size="sm" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#eceae3] pt-4">
        <Button
          onClick={onRemove}
          disabled={isRemovingApp}
          className="pressable inline-flex h-8 items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          {isRemovingApp ? 'Removing...' : 'Remove from README'}
        </Button>

        <div className="flex items-center gap-2">
          <a
            href={uninstallUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium text-[#5c5b57] hover:bg-[#f2f1ec] hover:text-[#111110]"
          >
            Uninstall app
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium text-[#5c5b57] hover:bg-[#f2f1ec] hover:text-[#111110]"
          >
            <LogOut className="h-3 w-3" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}

export function DisconnectedAppPanel({ appInstallHref }: { appInstallHref: string }) {
  return (
    <div className="space-y-5">
      <a
        href={appInstallHref}
        className="cta-primary flex h-12 w-full items-center justify-center gap-2.5 rounded-xl px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e7c66]"
      >
        <GithubMark className="h-5 w-5" />
        Install GitHub App
      </a>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {APP_BENEFITS.map((benefit) => (
          <div key={benefit} className="flex items-start gap-2 text-xs leading-snug text-[#5c5b57]">
            <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-[#0e7c66] text-white" aria-hidden="true">
              <Check className="h-3 w-3 stroke-[2.5]" />
            </span>
            <span>{benefit}</span>
          </div>
        ))}
      </div>
      <div className="border-t border-[#eceae3] pt-4 text-center text-xs text-[#6e6c65]">
        Already installed?{' '}
        <a href="/api/github/login" className="font-semibold text-[#0e7c66] hover:underline">
          Sign in to restyle or remove
        </a>
      </div>
    </div>
  );
}

export function GithubActionPanel({
  installUsername,
  activeGithubUsername,
  hasProfileRepo,
  newWorkflowUrl,
  createProfileRepoUrl,
  workflowYaml,
  onInstallUsernameChange,
  onCopy,
}: {
  installUsername: string;
  activeGithubUsername: string;
  hasProfileRepo: boolean | null;
  newWorkflowUrl: string;
  createProfileRepoUrl: string;
  workflowYaml: string;
  onInstallUsernameChange: (value: string) => void;
  onCopy: (text: string, label: string) => void;
}) {
  return (
    <TabsPanel value="github" className="mt-5 space-y-4">
      <Field>
        <FieldLabel className="block text-xs font-semibold text-[#111110]">Your GitHub username</FieldLabel>
        <div className="mt-1.5 flex items-center rounded-xl border border-[#dcdad2] bg-white px-3 focus-within:border-[#0e7c66]">
          <span className="text-xs font-medium text-[#8a8880]">github.com/</span>
          <Input
            value={installUsername}
            onChange={(e) => onInstallUsernameChange(e.target.value)}
            placeholder="your-username"
            className="h-10 min-w-0 flex-1 bg-transparent px-1 text-sm font-medium text-[#111110] placeholder:text-[#9c9a92] focus:outline-none"
          />
        </div>
      </Field>

      {hasProfileRepo === false && activeGithubUsername && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-950">
          <span>
            No <strong className="font-mono">{activeGithubUsername}/{activeGithubUsername}</strong> profile repo found yet.
          </span>
          <a href={createProfileRepoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-amber-900 underline underline-offset-2">
            Create it first <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
      )}

      <div className="space-y-3 rounded-2xl border border-[#e4e2dc] bg-[#faf9f6] p-4">
        {activeGithubUsername ? (
          <a
            href={newWorkflowUrl}
            target="_blank"
            rel="noreferrer"
            className="pressable flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0e7c66] px-4 text-sm font-semibold text-white shadow-xs hover:bg-[#0b6654]"
          >
            Install in {activeGithubUsername}/{activeGithubUsername}
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        ) : (
          <Button disabled className="flex h-11 w-full cursor-not-allowed items-center justify-center rounded-xl bg-[#d6d4cc] px-4 text-sm font-semibold text-[#5c5b57]">
            Enter your GitHub username above
          </Button>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e4e2dc] pt-3 text-xs text-[#5c5b57]">
          <span>Self-hosted GitHub Actions workflow</span>
          <button type="button" onClick={() => onCopy(workflowYaml, 'Workflow YAML')} className="inline-flex items-center gap-1.5 font-semibold text-[#0e7c66] hover:underline">
            <Copy className="h-3.5 w-3.5" aria-hidden="true" /> Copy workflow YAML
          </button>
        </div>
      </div>

      {hasProfileRepo !== false && (
        <div className="flex items-center justify-between text-[11px] text-[#6e6c65]">
          <span>Need a GitHub profile repo first?</span>
          <a href={createProfileRepoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium text-[#111110] hover:underline">
            Create {activeGithubUsername || 'username'}/{activeGithubUsername || 'username'}
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
      )}
    </TabsPanel>
  );
}

export function CliPanel({
  cliCommand,
  onCopy,
}: {
  cliCommand: string;
  onCopy: (text: string, label: string) => void;
}) {
  return (
    <TabsPanel value="cli" className="mt-5 space-y-3">
      <p className="text-xs text-[#5c5b57]">
        Generate SVGs locally with zero configuration. Replace{' '}
        <code className="rounded bg-[#f2f1ec] px-1 py-0.5 font-mono text-[11px]">--user</code> with{' '}
        <code className="rounded bg-[#f2f1ec] px-1 py-0.5 font-mono text-[11px]">--demo all</code> to test without a token.
      </p>
      <pre className="overflow-x-auto rounded-xl bg-[#111110] p-4 font-mono text-xs leading-relaxed text-slate-100">
        <code>{cliCommand}</code>
      </pre>
      <div className="flex justify-end">
        <Button
          onClick={() => onCopy(cliCommand, 'CLI command')}
          className="pressable inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#0e7c66] px-4 text-xs font-semibold text-white shadow-xs hover:bg-[#0b6654]"
        >
          <Copy className="h-3.5 w-3.5" aria-hidden="true" /> Copy command
        </Button>
      </div>
    </TabsPanel>
  );
}
