import { Check, Contrast, KeyRound, X } from 'lucide-react';
import { Switch, SwitchThumb } from '@ui-sdk/react/switch';
import { badgeRegistry, isValidHexColor } from '@engine/renderer/index.js';
import type { StudioConfig } from '../state/studio.ts';
import type { ContrastRating } from '../utils/contrast.ts';

const ALL_BADGE_IDS = Object.keys(badgeRegistry);

export function ToggleGrid({
  config,
  onPatchConfig,
}: {
  config: StudioConfig;
  onPatchConfig: (patch: Partial<StudioConfig>) => void;
}) {
  const toggles = [
    { key: 'showStats' as const, title: 'Show key metrics', subtitle: 'Display live stat captions below each badge card.', checked: config.showStats },
    { key: 'showTiers' as const, title: 'Tier materials', subtitle: 'Upgrade card backgrounds from clean Base to Bronze, Silver, Gold, and Obsidian volcanic glass.', checked: config.showTiers },
    { key: 'showLocked' as const, title: 'Show locked badges', subtitle: 'Display unearned badges with subtle progress bars.', checked: config.showLocked },
    { key: 'injectReadme' as const, title: 'Auto-inject README markers', subtitle: 'Automatically add HTML comments for clean placement.', checked: config.injectReadme },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
      {toggles.map((item) => (
        <label key={item.key} className="flex cursor-pointer items-start gap-3">
          <Switch checked={item.checked} onCheckedChange={(checked) => onPatchConfig({ [item.key]: checked })}>
            <SwitchThumb />
          </Switch>
          <div>
            <div className="text-xs font-semibold text-[#111110]">{item.title}</div>
            <div className="mt-0.5 text-[11px] leading-snug text-[#6e6c65]">{item.subtitle}</div>
          </div>
        </label>
      ))}
    </div>
  );
}

export function CustomColorsSection({
  config,
  effectivePalette,
  contrastRatio,
  contrastRating,
  onPatchConfig,
}: {
  config: StudioConfig;
  effectivePalette: { bg: string; text: string; accent: string };
  contrastRatio: number | null;
  contrastRating: ContrastRating;
  onPatchConfig: (patch: Partial<StudioConfig>) => void;
}) {
  const fields = [
    { id: 'custom-bg-hex', label: 'Background', key: 'customBg' as const, value: config.customBg, fallback: effectivePalette.bg },
    { id: 'custom-text-hex', label: 'Text', key: 'customText' as const, value: config.customText, fallback: effectivePalette.text },
    { id: 'custom-accent-hex', label: 'Accent', key: 'customAccent' as const, value: config.customAccent, fallback: effectivePalette.accent },
  ];

  return (
    <div className="space-y-3 border-t border-[#eceae3] pt-5">
      <span className="block text-xs font-semibold text-[#111110]">Custom colors</span>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {fields.map((field) => (
          <div key={field.id} className="space-y-1.5">
            <label htmlFor={field.id} className="block text-[11px] font-medium text-[#5c5b57]">
              {field.label}
            </label>
            <div className="flex h-10 items-center gap-2 rounded-xl border border-[#dcdad2] bg-white px-2.5 focus-within:border-[#0e7c66]">
              <input
                type="color"
                aria-label={`Pick ${field.label.toLowerCase()} color`}
                value={isValidHexColor(field.value) ? field.value.trim() : field.fallback}
                onChange={(e) => onPatchConfig({ [field.key]: e.target.value })}
                className="h-6 w-6 shrink-0 cursor-pointer rounded-md border border-[#e4e2dc] bg-transparent p-0"
              />
              <input
                id={field.id}
                value={field.value}
                onChange={(e) => onPatchConfig({ [field.key]: e.target.value })}
                placeholder={field.fallback}
                className="w-full min-w-0 bg-transparent font-mono text-xs text-[#111110] placeholder:text-[#8c8a82] focus:outline-none"
              />
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2.5 rounded-xl bg-[#e7f5f1] px-3.5 py-2.5 text-xs text-[#065f46]">
        <Contrast className="h-4 w-4 shrink-0 text-[#0e7c66]" aria-hidden="true" />
        <span className="font-medium tabular-nums">
          Contrast ratio: {contrastRatio !== null ? `${contrastRatio.toFixed(2)}:1` : 'N/A'}
        </span>
        <div className="flex items-center gap-1.5">
          <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${contrastRating === 'AAA' ? 'bg-[#0e7c66] text-white' : 'bg-[#d0ebe2] text-[#065f46]/70'}`}>
            AAA
          </span>
          <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${contrastRating === 'Low' ? 'bg-amber-200 text-amber-950' : 'bg-[#0e7c66] text-white'}`}>
            {contrastRating === 'Low' ? 'Low' : 'AA'}
          </span>
        </div>
      </div>
    </div>
  );
}

export function BadgeVisibilitySection({
  excludedBadges,
  onToggleBadge,
  onShowAll,
}: {
  excludedBadges: string[];
  onToggleBadge: (badgeId: string) => void;
  onShowAll: () => void;
}) {
  return (
    <div className="space-y-2.5 border-t border-[#eceae3] pt-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-[#111110]">Badge visibility</span>
        {excludedBadges.length > 0 && (
          <button type="button" onClick={onShowAll} className="text-[11px] font-semibold text-[#0e7c66] hover:underline">
            Show all {ALL_BADGE_IDS.length}
          </button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-3">
        {ALL_BADGE_IDS.map((badgeId) => {
          const meta = badgeRegistry[badgeId];
          const isVisible = !excludedBadges.includes(badgeId);
          return (
            <button
              key={badgeId}
              type="button"
              title={meta?.dataSourceNote}
              onClick={() => onToggleBadge(badgeId)}
              aria-pressed={isVisible}
              className="flex items-center gap-2 rounded-lg py-1 text-left text-xs text-[#2a2a28] hover:text-[#111110]"
            >
              <span
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                  isVisible ? 'border-[#0e7c66] bg-[#0e7c66] text-white' : 'border-[#c8c5bc] bg-white'
                }`}
                aria-hidden="true"
              >
                {isVisible && <Check className="h-3 w-3 stroke-[2.5]" />}
              </span>
              <span className="truncate">{meta?.title ?? badgeId}</span>
              {meta?.dataSource === 'graphql-only' && (
                <span className="shrink-0 rounded bg-amber-100 px-1 py-0.5 text-[9px] font-bold text-amber-900">
                  App
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function TokenSection({
  tokenInput,
  onTokenChange,
}: {
  tokenInput: string;
  onTokenChange: (value: string) => void;
}) {
  return (
    <div className="space-y-2 border-t border-[#eceae3] pt-5">
      <label htmlFor="optional-github-pat" className="block text-xs font-semibold text-[#111110]">
        GitHub token (optional)
      </label>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="flex h-10 flex-1 items-center gap-2 rounded-xl border border-[#dcdad2] bg-white px-3 focus-within:border-[#0e7c66]">
          <KeyRound className="h-3.5 w-3.5 shrink-0 text-[#8c8a82]" aria-hidden="true" />
          <input
            id="optional-github-pat"
            type="password"
            value={tokenInput}
            onChange={(e) => onTokenChange(e.target.value)}
            placeholder="ghp_..."
            autoComplete="off"
            className="w-full min-w-0 bg-transparent font-mono text-xs text-[#111110] placeholder:text-[#8c8a82] focus:outline-none"
          />
          {tokenInput && (
            <button
              type="button"
              onClick={() => onTokenChange('')}
              aria-label="Clear token"
              className="text-[#8c8a82] hover:text-[#111110]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
        <span className="text-[11px] leading-snug text-[#6e6c65] sm:max-w-[180px]">
          Unlocks full 365-day preview stats without signing in (in-memory only, never saved).
        </span>
      </div>
    </div>
  );
}
