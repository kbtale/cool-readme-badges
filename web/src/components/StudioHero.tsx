import { ArrowRight, ExternalLink, LoaderCircle, X } from 'lucide-react';
import { Button } from '@ui-sdk/react/button';
import { Input } from '@ui-sdk/react/input';
import type { BadgeTier } from '@engine/calculators/index.js';
import {
  QUICK_SAMPLE_USERS,
  TIER_STYLES,
  type AppBanner,
  type ProfileState,
} from '../state/studio.ts';
import { GithubMark, StarOnGithubLink } from './Brand.tsx';

const BANNER_TONES: Record<AppBanner['tone'], string> = {
  success: 'border-[#0e7c66]/30 bg-[#e7f5f1] text-[#065f46]',
  warning: 'border-amber-200 bg-amber-50 text-amber-950',
  error: 'border-red-200 bg-red-50 text-red-900',
};

interface StudioHeroProps {
  isConfigured: boolean;
  usernameInput: string;
  isLoading: boolean;
  fetchError: string | null;
  profileState: ProfileState;
  previewTierOverride: BadgeTier | null;
  materialSwatches: Record<BadgeTier, string>;
  appBanner: AppBanner | null;
  repoStars: number | null;
  onUsernameChange: (value: string) => void;
  onSubmitUser: (event: React.SyntheticEvent<HTMLFormElement>) => void;
  onSelectSampleUser: (handle: string) => void;
  onSelectTierOverride: (tier: BadgeTier | null) => void;
  onDismissBanner: () => void;
}

function HeroBanner({
  banner,
  repoStars,
  onDismiss,
}: {
  banner: AppBanner;
  repoStars: number | null;
  onDismiss: () => void;
}) {
  return (
    <div
      role="status"
      className={`mt-5 flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-xs font-medium ${BANNER_TONES[banner.tone]}`}
    >
      <div className="min-w-0 flex-1 space-y-2">
        <p className="leading-relaxed">{banner.text}</p>
        <div className="flex flex-wrap items-center gap-2.5">
          {banner.linkHref && banner.linkLabel && (
            <a
              href={banner.linkHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold underline underline-offset-2"
            >
              {banner.linkLabel}
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          )}
          {banner.tone === 'success' && <StarOnGithubLink repoStars={repoStars} size="sm" />}
        </div>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss status message"
        className="shrink-0 rounded-md p-1 opacity-70 transition-opacity hover:opacity-100"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

function MaterialFinishesCard({
  previewTierOverride,
  materialSwatches,
  onSelectTierOverride,
}: {
  previewTierOverride: BadgeTier | null;
  materialSwatches: Record<BadgeTier, string>;
  onSelectTierOverride: (tier: BadgeTier | null) => void;
}) {
  const activeMaterialSpec = previewTierOverride
    ? (TIER_STYLES.find((t) => t.key === previewTierOverride) ?? null)
    : null;

  return (
    <div className="hero-enter-delay-1 mt-6 rounded-2xl border border-[#e4e2dc] bg-white/90 p-4 shadow-[0_1px_2px_rgba(17,17,16,0.03),0_12px_28px_-14px_rgba(17,17,16,0.08)]">
      <div className="flex h-6 items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#5c5b57]">
          Material Finishes
        </span>
        {previewTierOverride ? (
          <button
            type="button"
            onClick={() => onSelectTierOverride(null)}
            className="pressable inline-flex h-6 items-center rounded-md bg-[#e7f5f1] px-2 text-[11px] font-semibold text-[#065f46] hover:bg-[#d6efe7]"
          >
            Reset to live ranks
          </button>
        ) : (
          <span className="inline-flex h-6 items-center text-[11px] text-[#7b7971]">
            Click a finish to inspect
          </span>
        )}
      </div>

      <div className="mt-3 grid grid-cols-5 gap-1.5 sm:gap-2">
        {TIER_STYLES.map((tierStyle) => {
          const isSelected = previewTierOverride === tierStyle.key;
          return (
            <button
              key={tierStyle.key}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectTierOverride(isSelected ? null : tierStyle.key)}
              className={`material-specimen pressable flex flex-col items-center rounded-xl border p-1.5 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e7c66] ${
                isSelected
                  ? 'border-[#0e7c66] bg-[#f8fdfb] ring-1 ring-[#0e7c66]'
                  : 'border-[#eceae3] bg-[#faf9f6] hover:border-[#d6d3cb] hover:bg-white'
              }`}
            >
              <span
                className="swatch-svg block aspect-square w-full max-w-[46px] overflow-hidden rounded-[9px]"
                dangerouslySetInnerHTML={{ __html: materialSwatches[tierStyle.key] }}
              />
              <span className="mt-1.5 text-[10px] font-semibold tracking-tight text-[#111110]">
                {tierStyle.label}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex min-h-[36px] items-center">
        <p className="text-[11px] leading-[17px] text-[#5c5b57]">
          {activeMaterialSpec ? (
            <span>
              <strong className="font-semibold text-[#111110]">{activeMaterialSpec.label}:</strong>{' '}
              {activeMaterialSpec.finish}
            </span>
          ) : (
            'Badges unlock in clean Base and forge into metallic and volcanic finishes as your stats climb.'
          )}
        </p>
      </div>
    </div>
  );
}

function HeroHintRow({
  fetchError,
  profileState,
  isLoading,
  onSelectSampleUser,
}: {
  fetchError: string | null;
  profileState: ProfileState;
  isLoading: boolean;
  onSelectSampleUser: (handle: string) => void;
}) {
  return (
    <div className="mt-3 min-h-[26px]">
      {fetchError ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-800">
          {fetchError}
        </p>
      ) : (
        <div className="flex flex-wrap items-center gap-1.5 text-xs leading-6 text-[#6e6c65]">
          {profileState.kind === 'demo' ? (
            <>
              <span>Try a live profile:</span>
              {QUICK_SAMPLE_USERS.map((handle) => (
                <button
                  key={handle}
                  type="button"
                  disabled={isLoading}
                  onClick={() => onSelectSampleUser(handle)}
                  className="pressable rounded-md border border-[#e4e2dc] bg-white px-2 py-0.5 font-mono text-[11px] font-medium text-[#454440] hover:border-[#0e7c66]/50 hover:text-[#065f46] disabled:opacity-50"
                >
                  @{handle}
                </button>
              ))}
            </>
          ) : (
            <span>
              Showing live achievements for{' '}
              <strong className="font-mono text-[#111110]">@{profileState.profile.username}</strong>.
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export function StudioHero({
  isConfigured,
  usernameInput,
  isLoading,
  fetchError,
  profileState,
  previewTierOverride,
  materialSwatches,
  appBanner,
  repoStars,
  onUsernameChange,
  onSubmitUser,
  onSelectSampleUser,
  onSelectTierOverride,
  onDismissBanner,
}: StudioHeroProps) {
  return (
    <div className="hero-enter min-w-0 lg:pt-4">
      <h1 className="text-4xl font-extrabold tracking-[-0.04em] text-[#111110] sm:text-[50px] sm:leading-[1.06]">
        Your GitHub activity, made <span className="text-[#0e7c66]">badge-worthy.</span>
      </h1>

      <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#5c5b57]">
        {isConfigured
          ? 'Turn your real GitHub activity into personalized SVG achievement badges for your profile README. Install through the GitHub App, no YAML required, and refresh daily.'
          : 'Turn your real GitHub activity into personalized SVG achievement badges for your profile README. Install automatically and keep them refreshed daily.'}
      </p>

      <form onSubmit={onSubmitUser} className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="flex h-12 w-full items-center gap-2.5 rounded-xl border border-[#dcdad2] bg-white px-3.5 shadow-[0_2px_8px_rgba(17,17,16,0.03)] transition-[border-color,box-shadow] duration-150 focus-within:border-[#0e7c66] focus-within:ring-2 focus-within:ring-[#0e7c66]/15 sm:flex-1">
          <GithubMark className="h-4.5 w-4.5 shrink-0 text-[#111110]" />
          <Input
            aria-label="GitHub username"
            value={usernameInput}
            onChange={(e) => onUsernameChange(e.target.value)}
            placeholder="@your-github-username"
            className="h-full min-w-0 flex-1 bg-transparent text-sm text-[#111110] placeholder:text-[#8c8a82] focus:outline-none"
          />
        </div>
        <Button
          type="submit"
          disabled={isLoading}
          className="cta-primary group inline-flex h-12 min-w-[126px] shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e7c66] disabled:opacity-60"
        >
          {isLoading ? (
            <>
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
              Loading
            </>
          ) : (
            <>
              Preview
              <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
            </>
          )}
        </Button>
      </form>

      <HeroHintRow
        fetchError={fetchError}
        profileState={profileState}
        isLoading={isLoading}
        onSelectSampleUser={onSelectSampleUser}
      />

      <MaterialFinishesCard
        previewTierOverride={previewTierOverride}
        materialSwatches={materialSwatches}
        onSelectTierOverride={onSelectTierOverride}
      />

      {appBanner && (
        <HeroBanner banner={appBanner} repoStars={repoStars} onDismiss={onDismissBanner} />
      )}
    </div>
  );
}
