"use client";

import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import {
  getLayoutFieldGroupsForSkin,
  isLayoutOptionField,
  isLayoutRoundnessField,
  isLayoutSpacingField,
  LAYOUT_BOOLEAN_DESCRIPTIONS,
  LAYOUT_FIELD_LABELS,
  LAYOUT_OPTIONS_BY_FIELD,
  type LayoutOption,
} from "@/lib/skins/layout-config";
import {
  BLOCK_ROUNDNESS_MAX,
  BLOCK_ROUNDNESS_MIN,
  BLOCK_SPACING_MAX,
  BLOCK_SPACING_MIN,
  BLOCKS_PANEL_PADDING_MAX,
  BLOCKS_PANEL_PADDING_MIN,
} from "@/lib/skins/tokens";
import type { SkinLayoutTokens } from "@/lib/skins/tokens";

type LayoutControlsProps = {
  skinId: string;
  values: SkinLayoutTokens;
  onChange: <K extends keyof SkinLayoutTokens>(
    key: K,
    value: SkinLayoutTokens[K],
  ) => void;
  disabled?: boolean;
};

function OptionGrid<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled,
}: {
  label: string;
  options: readonly LayoutOption<T>[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
}) {
  const groupId = `layout-option-${label.replace(/\s+/g, "-").toLowerCase()}`;

  return (
    <div className="grid gap-3">
      <p id={groupId} className="text-sm font-medium text-clad-ink">
        {label}
      </p>
      <div
        role="group"
        aria-labelledby={groupId}
        className="flex flex-wrap gap-2"
      >
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              disabled={disabled}
              onClick={() => onChange(option.value)}
              className={cn(
                "min-w-[5.5rem] rounded-clad-md border px-3 py-2 text-left transition-all",
                "disabled:cursor-not-allowed disabled:opacity-60",
                selected
                  ? "border-clad-accent bg-clad-accent-subtle text-clad-accent shadow-[0_0_0_1px_var(--clad-accent)]"
                  : "border-clad-border bg-clad-surface-2 text-clad-ink hover:border-clad-accent/30",
              )}
              aria-pressed={selected}
            >
              <span className="block text-sm font-medium">{option.label}</span>
              {option.description ? (
                <span className="mt-0.5 block text-[11px] text-clad-ink-muted">
                  {option.description}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function LayoutSliderField({
  label,
  value,
  onChange,
  min,
  max,
  disabled,
  ariaLabel,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  disabled?: boolean;
  ariaLabel: string;
}) {
  return (
    <div className="rounded-clad-md border border-clad-border bg-clad-surface-2 px-4 py-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-clad-ink">{label}</p>
        <span className="rounded-full bg-clad-accent-subtle px-2.5 py-0.5 font-mono text-xs font-semibold text-clad-accent">
          {value}px
        </span>
      </div>
      <Slider
        value={value}
        onValueChange={onChange}
        min={min}
        max={max}
        step={1}
        disabled={disabled}
        aria-label={ariaLabel}
      />
    </div>
  );
}

function BlockRoundnessField({
  value,
  onChange,
  disabled,
}: {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}) {
  return (
    <LayoutSliderField
      label={LAYOUT_FIELD_LABELS.blockRoundness}
      value={value}
      onChange={onChange}
      min={BLOCK_ROUNDNESS_MIN}
      max={BLOCK_ROUNDNESS_MAX}
      disabled={disabled}
      ariaLabel="Block corner radius"
    />
  );
}

function BlockSpacingField({
  value,
  onChange,
  disabled,
}: {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}) {
  return (
    <LayoutSliderField
      label={LAYOUT_FIELD_LABELS.blockSpacing}
      value={value}
      onChange={onChange}
      min={BLOCK_SPACING_MIN}
      max={BLOCK_SPACING_MAX}
      disabled={disabled}
      ariaLabel="Gap between blocks"
    />
  );
}

function BlocksPanelField({
  values,
  onChange,
  disabled,
}: {
  values: SkinLayoutTokens;
  onChange: LayoutControlsProps["onChange"];
  disabled?: boolean;
}) {
  return (
    <div className="grid gap-3 rounded-clad-md border border-clad-border bg-clad-surface-2 px-4 py-3">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-clad-ink">
            {LAYOUT_FIELD_LABELS.blocksPanel}
          </p>
          <p className="mt-0.5 text-[11px] text-clad-ink-muted">
            {LAYOUT_BOOLEAN_DESCRIPTIONS.blocksPanel}
          </p>
        </div>
        <Switch
          checked={values.blocksPanel}
          onCheckedChange={(value) => onChange("blocksPanel", value)}
          disabled={disabled}
          aria-label={LAYOUT_FIELD_LABELS.blocksPanel}
        />
      </div>

      {values.blocksPanel ? (
        <div className="grid gap-3 border-t border-clad-border pt-3">
          <LayoutSliderField
            label={LAYOUT_FIELD_LABELS.blocksPanelRoundness}
            value={values.blocksPanelRoundness}
            onChange={(value) => onChange("blocksPanelRoundness", value)}
            min={BLOCK_ROUNDNESS_MIN}
            max={BLOCK_ROUNDNESS_MAX}
            disabled={disabled}
            ariaLabel="Blocks panel corner radius"
          />
          <LayoutSliderField
            label={LAYOUT_FIELD_LABELS.blocksPanelPadding}
            value={values.blocksPanelPadding}
            onChange={(value) => onChange("blocksPanelPadding", value)}
            min={BLOCKS_PANEL_PADDING_MIN}
            max={BLOCKS_PANEL_PADDING_MAX}
            disabled={disabled}
            ariaLabel="Blocks panel inner padding"
          />
        </div>
      ) : null}
    </div>
  );
}

export function LayoutControls({
  skinId,
  values,
  onChange,
  disabled = false,
}: LayoutControlsProps) {
  const fieldGroups = getLayoutFieldGroupsForSkin(skinId);

  return (
    <div className="grid gap-8">
      {fieldGroups.map((group) => (
        <section key={group.title} className="grid gap-5">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-clad-ink-muted">
            {group.title}
          </h4>
          {group.fields.map((key) => {
            if (isLayoutRoundnessField(key)) {
              return (
                <BlockRoundnessField
                  key={key}
                  value={values.blockRoundness}
                  onChange={(value) => onChange("blockRoundness", value)}
                  disabled={disabled}
                />
              );
            }

            if (isLayoutSpacingField(key)) {
              return (
                <BlockSpacingField
                  key={key}
                  value={values.blockSpacing}
                  onChange={(value) => onChange("blockSpacing", value)}
                  disabled={disabled}
                />
              );
            }

            if (key === "blocksPanel") {
              return (
                <BlocksPanelField
                  key={key}
                  values={values}
                  onChange={onChange}
                  disabled={disabled}
                />
              );
            }

            if (!isLayoutOptionField(key)) {
              return null;
            }

            return (
              <OptionGrid
                key={key}
                label={LAYOUT_FIELD_LABELS[key]}
                options={LAYOUT_OPTIONS_BY_FIELD[key]}
                value={values[key]}
                onChange={(value) => onChange(key, value)}
                disabled={disabled}
              />
            );
          })}
        </section>
      ))}
    </div>
  );
}
