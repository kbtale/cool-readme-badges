import { ArrowRight, ArrowUp, ExternalLink } from 'lucide-react';
import { Button } from '@ui-sdk/react/button';
import type { BadgeTier } from '@engine/calculators/index.js';
import { TIER_STYLES } from '../state/studio.ts';
import { GithubMark } from './Brand.tsx';

interface StudioFooterProps {
  isConnected: boolean;
  darkMaterialSwatches: Record<BadgeTier, string>;
  onOpenInstall: () => void;
  onSelectTier: (tier: BadgeTier) => void;
}

export function StudioFooter({
  isConnected,
  darkMaterialSwatches,
  onOpenInstall,
  onSelectTier,
}: StudioFooterProps) {
  return (
    <footer className="footer-obsidian border-t border-white/10 text-[#f7f6f2]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center">
          <div>
            <h2 className="text-3xl font-extrabold tracking-[-0.035em] text-white sm:text-4xl">
              Forge your GitHub profile.
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#a8a69e]">
              30 tiered developer achievements across 8 handcrafted SVG themes, refreshed automatically in your profile README every day.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button
                onClick={onOpenInstall}
                className="cta-primary group inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10b981]"
              >
                <GithubMark className="h-4 w-4" />
                {isConnected ? 'Manage GitHub App' : 'Add to my GitHub Repo'}
                <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
              </Button>
              <a
                href="#studio-top"
                className="cta-ghost-dark inline-flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60"
              >
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
                Back to studio
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 backdrop-blur-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#a8a69e]">
                Five Material Tiers
              </span>
              <span className="font-mono text-[11px] text-[#7c7a72]">Pure SVG · Zero Hosting</span>
            </div>
            <div className="mt-4 grid grid-cols-5 gap-2.5">
              {TIER_STYLES.map((tierStyle) => (
                <a
                  key={tierStyle.key}
                  href="#studio-top"
                  onClick={() => onSelectTier(tierStyle.key)}
                  className="material-specimen pressable group flex flex-col items-center rounded-xl border border-white/10 bg-white/[0.03] p-2 text-center hover:border-white/25 hover:bg-white/[0.07]"
                >
                  <span
                    className="swatch-svg block aspect-square w-full max-w-[54px] overflow-hidden rounded-[10px]"
                    dangerouslySetInnerHTML={{ __html: darkMaterialSwatches[tierStyle.key] }}
                  />
                  <span className="mt-2 text-[10px] font-semibold tracking-wide text-[#e5e3dc] group-hover:text-white">
                    {tierStyle.label}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#8f8d85]">
          <div className="flex flex-wrap items-center gap-2.5">
            <img src="./favicon.svg" alt="" width={20} height={20} className="h-5 w-5 rounded" />
            <span className="font-semibold text-[#f7f6f2]">Cool Readme Badges</span>
            <span className="text-white/25" aria-hidden="true">/</span>
            <span>Open-source GPL-3.0</span>
          </div>
          <div className="flex flex-wrap items-center gap-5 font-medium">
            <a href="#studio-top" className="transition-colors hover:text-white">Studio</a>
            <a href="#badge-guide" className="transition-colors hover:text-white">All 30 badges</a>
            <a href="https://github.com/kbtale/cool-readme-badges" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 transition-colors hover:text-white">
              GitHub <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <a href="https://github.com/kbtale/cool-readme-badges/issues" target="_blank" rel="noreferrer" className="transition-colors hover:text-white">
              Issues
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
