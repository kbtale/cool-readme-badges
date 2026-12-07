import {
  AlignLeft,
  ArrowDown,
  ArrowUp,
  Settings,
  Terminal,
  X,
} from 'lucide-react';
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@ui-sdk/react/dialog';
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from '@ui-sdk/react/segmented-control';
import { Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs';
import type { ReadmePlacement } from '@engine/renderer/index.js';
import type { AppConnection } from '../state/studio.ts';
import { GithubMark } from './Brand.tsx';
import {
  CliPanel,
  ConnectedAppPanel,
  DisconnectedAppPanel,
  GithubActionPanel,
} from './InstallPanels.tsx';

const TAB_CLASS =
  'pressable flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#e4e2dc] bg-white px-3 text-xs font-semibold text-[#111110] hover:bg-[#f7f6f2] data-selected:border-[#0e7c66] data-selected:bg-[#e7f5f1] data-selected:text-[#065f46]';

const PLACEMENT_ITEM_CLASS =
  'flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-xs font-semibold text-[#5c5b57] transition-colors duration-150 hover:text-[#111110] data-checked:text-[#065f46]';

interface InstallDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  app: AppConnection;
  placement: ReadmePlacement;
  onPlacementChange: (next: ReadmePlacement) => void;
  appInstallHref: string;
  installUsername: string;
  activeGithubUsername: string;
  hasProfileRepo: boolean | null;
  newWorkflowUrl: string;
  createProfileRepoUrl: string;
  workflowYaml: string;
  cliCommand: string;
  repoStars: number | null;
  isSyncingApp: boolean;
  isRemovingApp: boolean;
  onInstallUsernameChange: (value: string) => void;
  onSync: () => void;
  onRemove: () => void;
  onLogout: () => void;
  onCopy: (text: string, label: string) => void;
}

function dialogCopy(app: AppConnection): { title: string; description: string } {
  switch (app.status) {
    case 'connected':
      return {
        title: `Manage @${app.login}/${app.login}`,
        description: 'Update your theme or README position anytime, or cleanly remove badges.',
      };
    case 'disconnected':
      return {
        title: 'Install with GitHub App',
        description: 'Connect your profile repo once. No workflow files needed, refreshed daily.',
      };
    case 'unconfigured':
      return {
        title: 'Add to your GitHub profile',
        description: 'Generate your SVG badges automatically and refresh them daily.',
      };
  }
}

function PlacementPicker({
  placement,
  onChange,
}: {
  placement: ReadmePlacement;
  onChange: (next: ReadmePlacement) => void;
}) {
  return (
    <div className="space-y-2">
      <span className="block text-xs font-semibold text-[#111110]">Position in README.md</span>
      <SegmentedControl
        aria-label="README badge position"
        value={placement}
        onValueChange={(next) => {
          if (next === 'top' || next === 'after-heading' || next === 'bottom') onChange(next);
        }}
        className="w-full"
      >
        <SegmentedControlIndicator />
        <SegmentedControlItem value="top" className={PLACEMENT_ITEM_CLASS}>
          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" /> Top
        </SegmentedControlItem>
        <SegmentedControlItem value="after-heading" className={PLACEMENT_ITEM_CLASS}>
          <AlignLeft className="h-3.5 w-3.5" aria-hidden="true" /> After heading
        </SegmentedControlItem>
        <SegmentedControlItem value="bottom" className={PLACEMENT_ITEM_CLASS}>
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" /> Bottom
        </SegmentedControlItem>
      </SegmentedControl>
      <p className="text-[11px] text-[#6e6c65]">Move the COOL-BADGES comments anytime.</p>
    </div>
  );
}

export function InstallDialog(props: InstallDialogProps) {
  const { app } = props;
  const isConfigured = app.status !== 'unconfigured';
  const isConnected = app.status === 'connected';
  const copy = dialogCopy(app);

  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogTrigger
        className={`inline-flex h-9 items-center gap-2 rounded-xl px-4 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e7c66] ${
          isConnected ? 'cta-secondary' : 'cta-primary'
        }`}
      >
        <GithubMark className="h-4 w-4" />
        {isConnected ? 'Manage App' : 'Add to my GitHub Repo'}
      </DialogTrigger>
      <DialogBackdrop />
      <DialogContent>
        <div className="flex items-start justify-between gap-4">
          <div>
            <DialogTitle className="text-2xl font-extrabold tracking-[-0.03em] text-[#111110]">
              {copy.title}
            </DialogTitle>
            <DialogDescription className="mt-1 text-sm text-[#5c5b57]">
              {copy.description}
            </DialogDescription>
          </div>
          <DialogClose
            aria-label="Close install dialog"
            className="pressable flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#e4e2dc] bg-white text-[#5c5b57] hover:bg-[#f7f6f2] hover:text-[#111110]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </DialogClose>
        </div>

        <Tabs key={isConfigured ? 'app-enabled' : 'action-only'} defaultValue={isConfigured ? 'app' : 'github'} className="mt-6">
          <TabsList aria-label="Install method">
            {isConfigured && (
              <TabsTab value="app" className={TAB_CLASS}>
                <GithubMark className="h-4 w-4" /> GitHub App
              </TabsTab>
            )}
            <TabsTab value="github" className={TAB_CLASS}>
              <Settings className="h-4 w-4" aria-hidden="true" /> GitHub Action
            </TabsTab>
            <TabsTab value="cli" className={TAB_CLASS}>
              <Terminal className="h-4 w-4" aria-hidden="true" /> Local CLI
            </TabsTab>
          </TabsList>

          {isConfigured && (
            <TabsPanel value="app" className="mt-5 space-y-5">
              <PlacementPicker placement={props.placement} onChange={props.onPlacementChange} />
              {app.status === 'connected' ? (
                <ConnectedAppPanel
                  login={app.login}
                  uninstallUrl={app.uninstallUrl}
                  repoStars={props.repoStars}
                  isSyncingApp={props.isSyncingApp}
                  isRemovingApp={props.isRemovingApp}
                  onSync={props.onSync}
                  onRemove={props.onRemove}
                  onLogout={props.onLogout}
                />
              ) : (
                <DisconnectedAppPanel appInstallHref={props.appInstallHref} />
              )}
            </TabsPanel>
          )}

          <GithubActionPanel
            installUsername={props.installUsername}
            activeGithubUsername={props.activeGithubUsername}
            hasProfileRepo={props.hasProfileRepo}
            newWorkflowUrl={props.newWorkflowUrl}
            createProfileRepoUrl={props.createProfileRepoUrl}
            workflowYaml={props.workflowYaml}
            onInstallUsernameChange={props.onInstallUsernameChange}
            onCopy={props.onCopy}
          />
          <CliPanel cliCommand={props.cliCommand} onCopy={props.onCopy} />
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
