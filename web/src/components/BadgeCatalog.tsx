import { useMemo, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { Button } from '@ui-sdk/react/button';
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from '@ui-sdk/react/segmented-control';
import type { BadgeEvaluation, BadgeTier } from '@engine/calculators/index.js';
import {
  DEFAULT_GRID_CONFIG,
  badgeRegistry,
  generateSVG,
  type BadgeMetadata,
  type ThemeConfig,
} from '@engine/renderer/index.js';
import {
  BADGE_CATEGORY_LABELS,
  BADGE_GUIDE_FILTERS,
  TIER_STYLES,
  type BadgeGuideFilter,
  type ProfileState,
} from '../state/studio.ts';

const ALL_BADGE_METADATA = Object.values(badgeRegistry);

function matchesCategory(meta: BadgeMetadata, filter: BadgeGuideFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'rest' || filter === 'graphql-only') return meta.dataSource === filter;
  return meta.category === filter;
}

function matchesFilter(meta: BadgeMetadata, filter: BadgeGuideFilter, query: string): boolean {
  if (!matchesCategory(meta, filter)) return false;
  if (!query) return true;
  const fields = [meta.id, meta.title, meta.rule, BADGE_CATEGORY_LABELS[meta.category]];
  return fields.some((field) => field.toLowerCase().includes(query));
}

function availabilityStyle(source: BadgeMetadata['dataSource']): { label: string; className: string } {
  switch (source) {
    case 'graphql-only':
      return { label: 'GitHub App required', className: 'font-semibold text-amber-800' };
    case 'rest':
      return { label: 'Instant preview', className: 'font-semibold text-[#0e7c66]' };
    case 'rest-partial':
      return { label: 'Full with App', className: 'text-[#6e6c65]' };
  }
}

interface BadgeCatalogProps {
  profileState: ProfileState;
  evaluationsById: Map<string, BadgeEvaluation>;
  theme: string;
  previewModeKey: 'light' | 'dark';
  canvasBackdrop: 'light' | 'dark';
  customTheme: ThemeConfig;
  showTiers: boolean;
}

function BadgeStatusPill({
  showLiveStatus,
  evaluation,
  isGraphqlOnly,
}: {
  showLiveStatus: boolean;
  evaluation: BadgeEvaluation | undefined;
  isGraphqlOnly: boolean;
}) {
  if (!showLiveStatus || !evaluation) return null;
  if (evaluation.unlocked) {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-[#0e7c66] px-2 py-0.5 text-[10px] font-semibold text-white">
        <Check className="h-2.5 w-2.5" aria-hidden="true" />
        Earned
      </span>
    );
  }
  if (isGraphqlOnly) return null;
  return <span className="font-mono text-[10px] font-medium text-[#8c8a82]">Locked</span>;
}

function BadgeCard({
  meta,
  thumbnail,
  evaluation,
  profileState,
  canvasBackdrop,
  selectedTier,
  onToggleTier,
}: {
  meta: BadgeMetadata;
  thumbnail: string;
  evaluation: BadgeEvaluation | undefined;
  profileState: ProfileState;
  canvasBackdrop: 'light' | 'dark';
  selectedTier: BadgeTier | undefined;
  onToggleTier: (tier: BadgeTier) => void;
}) {
  const showLiveStatus = profileState.kind !== 'demo' && evaluation !== undefined;
  const isGraphqlOnly = meta.dataSource === 'graphql-only';
  const availability = availabilityStyle(meta.dataSource);

  return (
    <article className="grid grid-cols-[72px_minmax(0,1fr)] items-start gap-x-4 rounded-2xl border border-[#e4e2dc] bg-white p-4 shadow-[0_1px_2px_rgba(17,17,16,0.03)] transition-[border-color,box-shadow] duration-200 hover:border-[#cfcbb8] hover:shadow-[0_10px_24px_-14px_rgba(17,17,16,0.14)]">
      <div
        className={`badge-guide-thumb mt-0.5 flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-xl border sm:row-span-2 ${
          canvasBackdrop === 'dark' ? 'border-[#21262d] bg-[#0d1117]' : 'border-[#eceae3] bg-[#faf9f6]'
        }`}
        dangerouslySetInnerHTML={{ __html: thumbnail }}
      />
      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold tracking-[-0.015em] text-[#111110]">{meta.title}</h3>
            <span className="text-[11px] font-medium text-[#7b7971]">
              {BADGE_CATEGORY_LABELS[meta.category]}
              {' · '}
              <span className={availability.className}>{availability.label}</span>
            </span>
          </div>
          <BadgeStatusPill
            showLiveStatus={showLiveStatus}
            evaluation={evaluation}
            isGraphqlOnly={isGraphqlOnly}
          />
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[#5c5b57]">{meta.rule}</p>
      </div>
      <div className="col-span-2 min-w-0 sm:col-span-1 sm:col-start-2">
        <div
          aria-label="Tier thresholds"
          className="mt-3 grid grid-cols-5 gap-1 rounded-xl border border-[#e8e5dc] bg-[#f6f5f0] p-1"
        >
          {TIER_STYLES.map((tierStyle, index) => {
            const isPreviewed = selectedTier === tierStyle.key;
            const isEarnedTier = !selectedTier && showLiveStatus && evaluation.tier === tierStyle.key;
            const isDimmed = !selectedTier && showLiveStatus && evaluation.tier !== tierStyle.key;
            return (
              <button
                key={tierStyle.key}
                type="button"
                aria-pressed={isPreviewed}
                title={`Preview ${meta.title} in ${tierStyle.label} finish`}
                onClick={() => onToggleTier(tierStyle.key)}
                className={`pressable flex min-w-0 flex-col items-center justify-center rounded-lg border px-1 py-1.5 text-center transition-[border-color,box-shadow,opacity,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0e7c66] ${
                  tierStyle.stepSurface
                } ${isPreviewed || isEarnedTier ? tierStyle.activeRing : ''} ${
                  isDimmed ? 'opacity-55 hover:opacity-100' : ''
                }`}
              >
                <span className={`whitespace-nowrap font-mono text-[10.5px] font-bold leading-tight tracking-tight tabular-nums sm:text-[11px] ${tierStyle.stepValue}`}>
                  {meta.tiers[index]}
                </span>
                <span className={`mt-0.5 whitespace-nowrap text-[9.5px] font-semibold leading-none tracking-[0.01em] ${tierStyle.stepLabel}`}>
                  {tierStyle.label}
                </span>
              </button>
            );
          })}
        </div>
        {isGraphqlOnly && (
          <p className="mt-1.5 text-[11px] font-medium leading-snug text-amber-900">{meta.dataSourceNote}</p>
        )}
        {showLiveStatus && evaluation.statLabel && !(profileState.kind === 'rest' && isGraphqlOnly) && (
          <p className="mt-1.5 font-mono text-[11px] text-[#6e6c65] tabular-nums">
            @{profileState.profile.username}: {evaluation.statLabel}
          </p>
        )}
      </div>
    </article>
  );
}

function resolveCardInput(
  meta: BadgeMetadata,
  overrideTier: BadgeTier | undefined,
  liveEval: BadgeEvaluation | undefined
): string | BadgeEvaluation {
  if (overrideTier) {
    return {
      id: meta.id,
      category: meta.category,
      unlocked: true,
      tier: overrideTier,
      statLabel: '',
      progress: { current: 1, target: 1 },
      score: 1,
    };
  }
  return liveEval?.unlocked ? liveEval : meta.id;
}

const VALID_GUIDE_FILTERS = new Set<BadgeGuideFilter>(BADGE_GUIDE_FILTERS.map((f) => f.value));

function CatalogHeader({
  query,
  filter,
  onQueryChange,
  onFilterChange,
}: {
  query: string;
  filter: BadgeGuideFilter;
  onQueryChange: (value: string) => void;
  onFilterChange: (next: BadgeGuideFilter) => void;
}) {
  return (
    <div className="mb-6 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-[-0.03em] text-[#111110] sm:text-[28px]">
            All 30 badges
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-[#5c5b57]">
            Every badge unlocks in clean Base and levels up through Bronze, Silver, Gold, and volcanic Obsidian. 18 work in instant preview, 9 get full 365-day accuracy with the GitHub App, and 3 require the GitHub App.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#7b7971]" aria-hidden="true" />
          <input
            type="search"
            aria-label="Filter badges by name or rule"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search badges..."
            className="h-9 w-full rounded-xl border border-[#dcdad2] bg-white pr-8 pl-8.5 text-xs text-[#111110] placeholder:text-[#8c8a82] transition-[border-color,box-shadow] duration-150 focus:border-[#0e7c66] focus:ring-2 focus:ring-[#0e7c66]/15 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange('')}
              aria-label="Clear badge search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-[#7b7971] hover:text-[#111110]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="max-w-full overflow-x-auto pb-1">
        <SegmentedControl
          aria-label="Filter badges by category"
          value={filter}
          onValueChange={(next) => {
            if (next && VALID_GUIDE_FILTERS.has(next)) onFilterChange(next);
          }}
        >
          <SegmentedControlIndicator />
          {BADGE_GUIDE_FILTERS.map((item) => (
            <SegmentedControlItem
              key={item.value}
              value={item.value}
              className="inline-flex h-8 cursor-pointer items-center whitespace-nowrap rounded-lg px-3 text-xs font-semibold text-[#5c5b57] transition-colors duration-150 hover:text-[#111110] data-checked:text-[#065f46]"
            >
              {item.label}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      </div>
    </div>
  );
}

export function BadgeCatalog({
  profileState,
  evaluationsById,
  theme,
  previewModeKey,
  canvasBackdrop,
  customTheme,
  showTiers,
}: BadgeCatalogProps) {
  const [filter, setFilter] = useState<BadgeGuideFilter>('all');
  const [query, setQuery] = useState('');
  const [tierOverrides, setTierOverrides] = useState<Record<string, BadgeTier>>({});

  const visibleEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_BADGE_METADATA.filter((meta) => matchesFilter(meta, filter, q));
  }, [filter, query]);

  const thumbnails = useMemo(() => {
    const map: Record<string, string> = {};
    for (const meta of visibleEntries) {
      const overrideTier = tierOverrides[meta.id];
      const liveEval = profileState.kind !== 'demo' ? evaluationsById.get(meta.id) : undefined;
      const input = resolveCardInput(meta, overrideTier, liveEval);
      map[meta.id] = generateSVG([input], theme, previewModeKey, customTheme, {
        ...DEFAULT_GRID_CONFIG,
        columns: 1,
        showStats: false,
        showTiers: Boolean(overrideTier) || Boolean(liveEval?.unlocked && showTiers),
        scale: 1,
      });
    }
    return map;
  }, [visibleEntries, tierOverrides, profileState.kind, evaluationsById, theme, previewModeKey, customTheme, showTiers]);

  const toggleTier = (id: string, tier: BadgeTier) => {
    setTierOverrides((prev) => {
      if (prev[id] === tier) {
        const { [id]: _removed, ...rest } = prev;
        return rest;
      }
      return { ...prev, [id]: tier };
    });
  };

  return (
    <section id="badge-guide" aria-label="All 30 badges" className="mt-16 scroll-mt-24 border-t border-[#e4e2dc] pt-12">
      <CatalogHeader query={query} filter={filter} onQueryChange={setQuery} onFilterChange={setFilter} />

      {visibleEntries.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#d6d3cb] bg-white/70 px-6 py-12 text-center">
          <p className="text-sm font-semibold text-[#111110]">No matching badges</p>
          <p className="mt-1 text-xs text-[#5c5b57]">Try a different keyword or reset the category filter.</p>
          <Button
            onClick={() => {
              setQuery('');
              setFilter('all');
            }}
            className="cta-secondary mt-4 inline-flex h-8 items-center rounded-lg px-3 text-xs font-semibold"
          >
            Reset filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {visibleEntries.map((meta) => (
            <BadgeCard
              key={meta.id}
              meta={meta}
              thumbnail={thumbnails[meta.id] ?? ''}
              evaluation={evaluationsById.get(meta.id)}
              profileState={profileState}
              canvasBackdrop={canvasBackdrop}
              selectedTier={tierOverrides[meta.id]}
              onToggleTier={(tier) => toggleTier(meta.id, tier)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
