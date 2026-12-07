import type { ReactNode } from 'react';
import { Check, Contrast, Download, LoaderCircle, Moon, RefreshCw, Sun, X } from 'lucide-react';
import { Button } from '@ui-sdk/react/button';
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from '@ui-sdk/react/segmented-control';
import type { BadgeTier } from '@engine/calculators/index.js';
import type { ColorMode } from '@engine/config.js';
import {
  THEME_GALLERY,
  TIER_STYLES,
  type AppConnection,
  type ProfileState,
  type StudioConfig,
} from '../state/studio.ts';
import { GithubMark } from './Brand.tsx';

const MODE_ITEM_CLASS =
  'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-[#5c5b57] transition-colors duration-150 hover:text-[#111110] data-checked:text-[#065f46]';

interface PreviewStageProps {
  profileState: ProfileState;
  app: AppConnection;
  config: StudioConfig;
  unlockedTotal: number;
  totalBadges: number;
  renderedSvg: string;
  themeThumbnails: Record<string, string>;
  previewTierOverride: BadgeTier | null;
  showAllBadges: boolean;
  isSyncingApp: boolean;
  onColorModeChange: (mode: ColorMode) => void;
  onShowAllChange: (showAll: boolean) => void;
  onClearTierOverride: () => void;
  onSelectTheme: (themeId: string) => void;
  onDownloadSvg: () => void;
  onSyncApp: () => void;
  onOpenInstall: () => void;
  customizeDrawer: ReactNode;
  installDialog: ReactNode;
}

function PreviewNoticeBar({
  profileState,
  app,
  onOpenInstall,
}: {
  profileState: ProfileState;
  app: AppConnection;
  onOpenInstall: () => void;
}) {
  if (profileState.kind === 'rest' && profileState.limitedNote) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200/80 bg-amber-50/70 px-5 py-2.5 text-xs text-amber-950">
        <span>{profileState.limitedNote}</span>
        {app.status === 'disconnected' && (
          <button
            type="button"
            onClick={onOpenInstall}
            className="shrink-0 font-semibold text-[#0e7c66] underline underline-offset-2 hover:text-[#0b6654]"
          >
            Unlock 30/30 with GitHub App
          </button>
        )}
      </div>
    );
  }
  if (profileState.kind === 'graphql') {
    return (
      <div className="flex items-center gap-2 border-b border-[#0e7c66]/20 bg-[#e7f5f1]/70 px-5 py-2 text-xs font-medium text-[#065f46]">
        <Check className="h-3.5 w-3.5 text-[#0e7c66]" aria-hidden="true" />
        <span>Full 365-day preview active across all 30 badges.</span>
      </div>
    );
  }
  return null;
}

function PreviewToolbar({
  colorMode,
  showAllBadges,
  overrideLabel,
  onColorModeChange,
  onShowAllChange,
  onClearTierOverride,
}: {
  colorMode: ColorMode;
  showAllBadges: boolean;
  overrideLabel: string | undefined;
  onColorModeChange: (mode: ColorMode) => void;
  onShowAllChange: (showAll: boolean) => void;
  onClearTierOverride: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#eceae3] bg-white px-4 py-3 sm:px-5">
      <SegmentedControl
        aria-label="Color mode"
        value={colorMode}
        onValueChange={(next) => {
          if (next === 'dark' || next === 'light' || next === 'auto') onColorModeChange(next);
        }}
      >
        <SegmentedControlIndicator />
        <SegmentedControlItem value="dark" className={MODE_ITEM_CLASS}>
          <Moon className="h-3.5 w-3.5" aria-hidden="true" /> Dark
        </SegmentedControlItem>
        <SegmentedControlItem value="light" className={MODE_ITEM_CLASS}>
          <Sun className="h-3.5 w-3.5" aria-hidden="true" /> Light
        </SegmentedControlItem>
        <SegmentedControlItem value="auto" className={MODE_ITEM_CLASS}>
          <Contrast className="h-3.5 w-3.5" aria-hidden="true" /> Auto
        </SegmentedControlItem>
      </SegmentedControl>

      <div className="flex items-center gap-2">
        {overrideLabel && (
          <button
            type="button"
            onClick={onClearTierOverride}
            className="pressable inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#0e7c66]/35 bg-[#e7f5f1] px-2.5 text-[11px] font-semibold text-[#065f46] hover:bg-[#d6efe7]"
          >
            <span>{overrideLabel} finish</span>
            <X className="h-3 w-3" aria-hidden="true" />
          </button>
        )}

        <SegmentedControl
          aria-label="Preview badge count"
          value={showAllBadges ? 'all' : 'top8'}
          onValueChange={(next) => {
            if (next === 'all') onShowAllChange(true);
            if (next === 'top8') onShowAllChange(false);
          }}
        >
          <SegmentedControlIndicator />
          <SegmentedControlItem value="top8" className={MODE_ITEM_CLASS}>Top 12</SegmentedControlItem>
          <SegmentedControlItem value="all" className={MODE_ITEM_CLASS}>All earned</SegmentedControlItem>
        </SegmentedControl>
      </div>
    </div>
  );
}

function ThemeStyleGallery({
  selectedTheme,
  canvasBackdrop,
  themeThumbnails,
  onSelectTheme,
}: {
  selectedTheme: string;
  canvasBackdrop: 'dark' | 'light';
  themeThumbnails: Record<string, string>;
  onSelectTheme: (themeId: string) => void;
}) {
  return (
    <section
      aria-label="Badge style"
      className="rounded-2xl border border-[#dfddd6] bg-white p-4 shadow-[0_1px_2px_rgba(17,17,16,0.03),0_12px_28px_-14px_rgba(17,17,16,0.08)]"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#5c5b57]">Badge Style</h2>
        <span className="font-mono text-[11px] text-[#7b7971]">8 pure SVG themes</span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
        {THEME_GALLERY.map((item) => {
          const isSelected = selectedTheme === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTheme(item.id)}
              aria-pressed={isSelected}
              className={`theme-tile pressable flex min-h-[104px] flex-col items-center justify-start rounded-xl border p-2 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e7c66] ${
                isSelected
                  ? 'border-[#0e7c66] bg-[#f8fdfb] ring-1 ring-[#0e7c66]'
                  : 'border-[#eceae3] bg-[#faf9f6] hover:border-[#d6d3cb] hover:bg-white'
              }`}
            >
              <div
                className={`theme-thumb flex h-14 w-14 items-center justify-center rounded-lg ${
                  canvasBackdrop === 'dark' ? 'bg-[#0d1117]' : 'bg-white'
                }`}
                dangerouslySetInnerHTML={{ __html: themeThumbnails[item.id] ?? '' }}
              />
              <span className="mt-2 text-[11px] font-semibold leading-tight text-[#111110]">
                {item.name}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function PreviewFrameHeader({
  headerLabel,
  unlockedTotal,
  totalBadges,
  earnedPercent,
}: {
  headerLabel: string;
  unlockedTotal: number;
  totalBadges: number;
  earnedPercent: number;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eceae3] bg-[#faf9f6] px-4 py-3 sm:px-5">
      <div className="flex items-center gap-2.5">
        <GithubMark className="h-4.5 w-4.5 text-[#111110]" />
        <span className="font-mono text-xs font-semibold text-[#111110] sm:text-[13px]">
          {headerLabel}
        </span>
        <span className="hidden rounded-md border border-[#e4e2dc] bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#6e6c65] sm:inline-block">
          badges.svg
        </span>
      </div>

      <div className="flex items-center gap-2.5">
        <span className="font-mono text-[11px] font-semibold text-[#5c5b57] tabular-nums">
          {unlockedTotal}/{totalBadges} earned
        </span>
        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#e6e3da]" aria-hidden="true">
          <div className="h-full rounded-full bg-[#0e7c66] transition-all duration-300" style={{ width: `${earnedPercent}%` }} />
        </div>
      </div>
    </div>
  );
}

export function PreviewStage(props: PreviewStageProps) {
  const { profileState, app, config, unlockedTotal, totalBadges, previewTierOverride } = props;
  const earnedPercent = Math.max(5, Math.min(100, Math.round((unlockedTotal / totalBadges) * 100)));
  const headerLabel =
    profileState.kind === 'demo' ? 'username/README.md' : `${profileState.profile.username}/README.md`;
  const overrideLabel = previewTierOverride
    ? TIER_STYLES.find((t) => t.key === previewTierOverride)?.label
    : undefined;

  return (
    <div className="hero-enter-delay-1 min-w-0 space-y-4">
      <div className="overflow-hidden rounded-2xl border border-[#dfddd6] bg-white shadow-[0_1px_2px_rgba(17,17,16,0.04),0_20px_48px_-16px_rgba(17,17,16,0.1)]">
        <PreviewFrameHeader
          headerLabel={headerLabel}
          unlockedTotal={unlockedTotal}
          totalBadges={totalBadges}
          earnedPercent={earnedPercent}
        />

        <PreviewNoticeBar profileState={profileState} app={app} onOpenInstall={props.onOpenInstall} />

        <PreviewToolbar
          colorMode={config.colorMode}
          showAllBadges={props.showAllBadges}
          overrideLabel={overrideLabel}
          onColorModeChange={props.onColorModeChange}
          onShowAllChange={props.onShowAllChange}
          onClearTierOverride={props.onClearTierOverride}
        />

        <div
          className={`flex min-h-[340px] flex-col items-center justify-center px-4 py-7 transition-colors duration-200 sm:min-h-[388px] sm:px-7 sm:py-8 ${
            config.canvasBackdrop === 'dark' ? 'studio-dot-dark' : 'studio-dot-light'
          }`}
        >
          <div
            className="studio-svg-stage w-full min-w-0 [&>svg]:mx-auto [&>svg]:h-auto [&>svg]:max-w-full"
            dangerouslySetInnerHTML={{ __html: props.renderedSvg }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#eceae3] bg-[#faf9f6] px-4 py-3.5 sm:px-5">
          <div className="flex flex-wrap items-center gap-2">
            {props.customizeDrawer}
            <Button
              onClick={props.onDownloadSvg}
              className="cta-secondary inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download SVG
            </Button>
            {app.status === 'connected' && (
              <Button
                onClick={props.onSyncApp}
                disabled={props.isSyncingApp}
                className="pressable inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#0e7c66] bg-[#e7f5f1] px-3.5 text-xs font-semibold text-[#065f46] hover:bg-[#d6efe7] disabled:opacity-60"
              >
                {props.isSyncingApp ? (
                  <>
                    <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> Updating
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Update my README
                  </>
                )}
              </Button>
            )}
          </div>
          {props.installDialog}
        </div>
      </div>

      <ThemeStyleGallery
        selectedTheme={config.theme}
        canvasBackdrop={config.canvasBackdrop}
        themeThumbnails={props.themeThumbnails}
        onSelectTheme={props.onSelectTheme}
      />
    </div>
  );
}
