import { Check, ChevronDown, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@ui-sdk/react/button';
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from '@ui-sdk/react/drawer';
import { Field, FieldLabel } from '@ui-sdk/react/field';
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from '@ui-sdk/react/segmented-control';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from '@ui-sdk/react/select';
import { PLACEMENT_OPTIONS, SORT_OPTIONS, type StudioConfig } from '../state/studio.ts';
import type { ContrastRating } from '../utils/contrast.ts';
import {
  BadgeVisibilitySection,
  CustomColorsSection,
  ToggleGrid,
  TokenSection,
} from './CustomizeSections.tsx';

const SEG_ITEM_CLASS =
  'flex h-9 flex-1 cursor-pointer items-center justify-center rounded-lg text-xs font-semibold text-[#5c5b57] transition-colors duration-150 hover:text-[#111110] data-checked:text-[#065f46]';

interface CustomizeDrawerProps {
  config: StudioConfig;
  effectivePalette: { bg: string; text: string; accent: string };
  contrastRatio: number | null;
  contrastRating: ContrastRating;
  tokenInput: string;
  onPatchConfig: (patch: Partial<StudioConfig>) => void;
  onToggleBadge: (badgeId: string) => void;
  onTokenChange: (value: string) => void;
  onReset: () => void;
}

function SortOrderField({
  sortBy,
  onChange,
}: {
  sortBy: StudioConfig['sortBy'];
  onChange: (next: StudioConfig['sortBy']) => void;
}) {
  return (
    <Field className="space-y-2">
      <FieldLabel className="block text-xs font-semibold text-[#111110]">Sort order</FieldLabel>
      <Select
        items={[...SORT_OPTIONS]}
        value={sortBy}
        onValueChange={(next) => {
          if (next === 'default' || next === 'tier' || next === 'category') onChange(next);
        }}
      >
        <SelectTrigger className="flex h-10 w-full items-center justify-between rounded-xl border border-[#dcdad2] bg-white px-3.5 text-xs font-medium text-[#111110] hover:border-[#b8b5ab]">
          <SelectValue />
          <ChevronDown className="h-4 w-4 text-[#5c5b57]" aria-hidden="true" />
        </SelectTrigger>
        <SelectContent>
          {SORT_OPTIONS.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              <span>{item.label}</span>
              <SelectItemIndicator>
                <Check className="h-3.5 w-3.5 text-[#0e7c66]" aria-hidden="true" />
              </SelectItemIndicator>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

function LayoutControls({
  config,
  onPatchConfig,
}: {
  config: StudioConfig;
  onPatchConfig: (patch: Partial<StudioConfig>) => void;
}) {
  return (
    <>
      <div className="space-y-2">
        <span className="block text-xs font-semibold text-[#111110]">Grid columns</span>
        <SegmentedControl
          aria-label="Grid columns"
          value={String(config.columns)}
          onValueChange={(next) => {
            if (next) onPatchConfig({ columns: Number(next) });
          }}
          className="w-full"
        >
          <SegmentedControlIndicator />
          {['2', '3', '4', '5', '6', '8'].map((col) => (
            <SegmentedControlItem key={col} value={col} className={`${SEG_ITEM_CLASS} tabular-nums`}>
              {col}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      </div>

      <div className="space-y-2">
        <span className="block text-xs font-semibold text-[#111110]">README position</span>
        <SegmentedControl
          aria-label="README position"
          value={config.placement}
          onValueChange={(next) => {
            if (next === 'top' || next === 'after-heading' || next === 'bottom') {
              onPatchConfig({ placement: next });
            }
          }}
          className="w-full"
        >
          <SegmentedControlIndicator />
          {PLACEMENT_OPTIONS.map((option) => (
            <SegmentedControlItem key={option.value} value={option.value} className={SEG_ITEM_CLASS}>
              {option.label}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      </div>

      <div className="space-y-2">
        <span className="block text-xs font-semibold text-[#111110]">Output format</span>
        <SegmentedControl
          aria-label="Output format"
          value={config.outputMode}
          onValueChange={(next) => {
            if (next === 'grid' || next === 'individual') onPatchConfig({ outputMode: next });
          }}
          className="w-full"
        >
          <SegmentedControlIndicator />
          <SegmentedControlItem value="grid" className={SEG_ITEM_CLASS}>Single Grid SVG</SegmentedControlItem>
          <SegmentedControlItem value="individual" className={SEG_ITEM_CLASS}>Individual Files</SegmentedControlItem>
        </SegmentedControl>
      </div>

      <SortOrderField sortBy={config.sortBy} onChange={(sortBy) => onPatchConfig({ sortBy })} />
    </>
  );
}

export function CustomizeDrawer({
  config,
  effectivePalette,
  contrastRatio,
  contrastRating,
  tokenInput,
  onPatchConfig,
  onToggleBadge,
  onTokenChange,
  onReset,
}: CustomizeDrawerProps) {
  return (
    <Drawer side="right">
      <DrawerTrigger className="cta-secondary inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold">
        <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
        Customize
      </DrawerTrigger>
      <DrawerBackdrop />
      <DrawerContent>
        <div className="flex items-start justify-between gap-4 border-b border-[#eceae3] px-6 py-5">
          <div>
            <DrawerTitle className="text-xl font-bold tracking-[-0.025em] text-[#111110]">
              Customize badges
            </DrawerTitle>
            <DrawerDescription className="mt-1 text-xs text-[#5c5b57]">
              Fine-tune layout, tiers, custom colors, curation, and optional token.
            </DrawerDescription>
          </div>
          <DrawerClose
            aria-label="Close customize panel"
            className="pressable flex h-8 w-8 items-center justify-center rounded-lg border border-[#e4e2dc] bg-white text-[#5c5b57] hover:bg-[#f7f6f2] hover:text-[#111110]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </DrawerClose>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5">
          <LayoutControls config={config} onPatchConfig={onPatchConfig} />
          <ToggleGrid config={config} onPatchConfig={onPatchConfig} />
          <CustomColorsSection
            config={config}
            effectivePalette={effectivePalette}
            contrastRatio={contrastRatio}
            contrastRating={contrastRating}
            onPatchConfig={onPatchConfig}
          />
          <BadgeVisibilitySection
            excludedBadges={config.excludedBadges}
            onToggleBadge={onToggleBadge}
            onShowAll={() => onPatchConfig({ excludedBadges: [] })}
          />
          <TokenSection tokenInput={tokenInput} onTokenChange={onTokenChange} />
        </div>

        <div className="border-t border-[#eceae3] bg-[#faf9f6] px-6 py-4">
          <Button
            onClick={onReset}
            className="pressable flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#dcdad2] bg-white text-xs font-semibold text-[#111110] hover:bg-[#f2f1ec]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset to defaults
          </Button>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
