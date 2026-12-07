import { Check } from 'lucide-react';
import { Button } from '@ui-sdk/react/button';
import { Toast, ToastRegion, ToastTitle, toast } from '@ui-sdk/react/toast';
import { badgeRegistry } from '@engine/renderer/index.js';
import { getContrastRating } from './utils/contrast.ts';
import {
  buildGithubCreateProfileRepoUrl,
  buildGithubNewWorkflowUrl,
} from './utils/snippets.ts';
import { buildInstallHref, type AppConnection } from './state/studio.ts';
import { useStudioApp } from './hooks/useStudioApp.ts';
import { GithubMark, StarOnGithubLink } from './components/Brand.tsx';
import { StudioHero } from './components/StudioHero.tsx';
import { PreviewStage } from './components/PreviewStage.tsx';
import { CustomizeDrawer } from './components/CustomizeDrawer.tsx';
import { InstallDialog } from './components/InstallDialog.tsx';
import { BadgeCatalog } from './components/BadgeCatalog.tsx';
import { StudioFooter } from './components/StudioFooter.tsx';

const TOTAL_BADGE_COUNT = Object.keys(badgeRegistry).length;

async function copyTextWithToast(text: string, label: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    toast(`${label} copied`);
  } catch {
    toast('Clipboard unavailable in this browser');
  }
}

function StudioHeader({
  app,
  repoStars,
  onOpenInstall,
}: {
  app: AppConnection;
  repoStars: number | null;
  onOpenInstall: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#e4e2dc] bg-[#f7f6f2]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a href="#" className="flex shrink-0 items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e7c66]">
          <img src="./favicon.svg" alt="" width={32} height={32} className="h-8 w-8 shrink-0 rounded-lg shadow-xs" />
          <span className="whitespace-nowrap text-[15px] font-bold tracking-[-0.025em] text-[#111110]">
            Cool Readme Badges
          </span>
        </a>

        <nav className="flex shrink-0 items-center gap-2 sm:gap-3" aria-label="Primary">
          <a href="#badge-guide" className="pressable hidden h-9 items-center whitespace-nowrap rounded-lg px-2.5 text-xs font-medium text-[#454440] hover:bg-[#eceae3] hover:text-[#111110] sm:inline-flex sm:text-[13px]">
            All 30 badges
          </a>
          <StarOnGithubLink repoStars={repoStars} hideOnMobile />
          <Button
            onClick={onOpenInstall}
            className={
              app.status === 'connected'
                ? 'pressable inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-[#0e7c66] bg-[#e7f5f1] px-3.5 text-xs font-semibold text-[#065f46] hover:bg-[#d6efe7] sm:text-[13px]'
                : 'cta-primary inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e7c66] sm:px-4 sm:text-[13px]'
            }
          >
            <GithubMark className={app.status === 'connected' ? 'h-4 w-4 text-[#0e7c66]' : 'h-4 w-4'} />
            {app.status === 'connected' ? `@${app.login}` : 'Add to GitHub'}
          </Button>
        </nav>
      </div>
    </header>
  );
}

function StudioWorkbench({ s }: { s: ReturnType<typeof useStudioApp> }) {
  return (
    <PreviewStage
      profileState={s.profileState}
      app={s.app}
      config={s.config}
      unlockedTotal={s.unlockedTotal}
      totalBadges={TOTAL_BADGE_COUNT}
      renderedSvg={s.renderedSvg}
      themeThumbnails={s.themeThumbnails}
      previewTierOverride={s.previewTierOverride}
      showAllBadges={s.showAllBadges}
      isSyncingApp={s.isSyncingApp}
      onColorModeChange={(next) =>
        s.patchConfig({ colorMode: next, ...(next === 'auto' ? {} : { canvasBackdrop: next }) })
      }
      onShowAllChange={s.setShowAllBadges}
      onClearTierOverride={() => s.setPreviewTierOverride(null)}
      onSelectTheme={(id) => s.patchConfig({ theme: id })}
      onDownloadSvg={s.handleDownloadSvg}
      onSyncApp={() => void s.handleAppSync()}
      onOpenInstall={() => s.setInstallDialogOpen(true)}
      customizeDrawer={
        <CustomizeDrawer
          config={s.config}
          effectivePalette={s.effectivePalette}
          contrastRatio={s.contrastRatio}
          contrastRating={getContrastRating(s.contrastRatio)}
          tokenInput={s.tokenInput}
          onPatchConfig={s.patchConfig}
          onToggleBadge={s.toggleBadge}
          onTokenChange={s.setTokenInput}
          onReset={s.resetCustomizations}
        />
      }
      installDialog={
        <InstallDialog
          open={s.installDialogOpen}
          onOpenChange={s.setInstallDialogOpen}
          app={s.app}
          placement={s.config.placement}
          onPlacementChange={(placement) => s.patchConfig({ placement })}
          appInstallHref={buildInstallHref(s.config, s.customTheme)}
          installUsername={s.installUsername}
          activeGithubUsername={s.activeGithubUsername}
          hasProfileRepo={s.hasProfileRepo}
          newWorkflowUrl={buildGithubNewWorkflowUrl(s.activeGithubUsername, s.workflowYaml, s.profileRepoBranch)}
          createProfileRepoUrl={buildGithubCreateProfileRepoUrl(s.activeGithubUsername)}
          workflowYaml={s.workflowYaml}
          cliCommand={s.cliCommand}
          repoStars={s.repoStars}
          isSyncingApp={s.isSyncingApp}
          isRemovingApp={s.isRemovingApp}
          onInstallUsernameChange={s.setInstallUsername}
          onSync={() => void s.handleAppSync()}
          onRemove={() => void s.handleAppRemove()}
          onLogout={() => void s.handleAppLogout()}
          onCopy={(text, label) => void copyTextWithToast(text, label)}
        />
      }
    />
  );
}

export function App() {
  const s = useStudioApp();

  return (
    <div className="min-h-screen overflow-x-clip bg-[#f7f6f2] text-[#111110]">
      <ToastRegion>
        {() => (
          <Toast>
            <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            <ToastTitle />
          </Toast>
        )}
      </ToastRegion>

      <StudioHeader app={s.app} repoStars={s.repoStars} onOpenInstall={() => s.setInstallDialogOpen(true)} />

      <main id="studio-top" className="mx-auto max-w-7xl px-4 pt-8 pb-20 sm:px-6 lg:px-8 lg:pt-12">
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,4.5fr)_minmax(0,7.5fr)] lg:items-start lg:gap-12">
          <StudioHero
            isConfigured={s.app.status !== 'unconfigured'}
            usernameInput={s.usernameInput}
            isLoading={s.isLoading}
            fetchError={s.fetchError}
            profileState={s.profileState}
            previewTierOverride={s.previewTierOverride}
            materialSwatches={s.materialSwatches}
            appBanner={s.appBanner}
            repoStars={s.repoStars}
            onUsernameChange={(value) => {
              s.setUsernameInput(value);
              s.setInstallUsername(value);
            }}
            onSubmitUser={(e) => {
              e.preventDefault();
              void s.fetchUserByHandle(s.usernameInput);
            }}
            onSelectSampleUser={(handle) => void s.fetchUserByHandle(handle)}
            onSelectTierOverride={s.setPreviewTierOverride}
            onDismissBanner={() => s.setAppBanner(null)}
          />
          <StudioWorkbench s={s} />
        </section>

        <BadgeCatalog
          profileState={s.profileState}
          evaluationsById={s.evaluationsById}
          theme={s.config.theme}
          previewModeKey={s.previewModeKey}
          canvasBackdrop={s.config.canvasBackdrop}
          customTheme={s.customTheme}
          showTiers={s.config.showTiers}
        />
      </main>

      <StudioFooter
        isConnected={s.app.status === 'connected'}
        darkMaterialSwatches={s.darkMaterialSwatches}
        onOpenInstall={() => s.setInstallDialogOpen(true)}
        onSelectTier={s.setPreviewTierOverride}
      />
    </div>
  );
}
