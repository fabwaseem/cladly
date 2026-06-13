"use client";

import { cn } from "@/lib/utils";
import {
  LAYOUT_FIELD_GROUPS,
  LAYOUT_FIELD_LABELS,
  LAYOUT_OPTIONS_BY_FIELD,
  type LayoutOption,
} from "@/lib/skins/layout-config";
import type { SkinLayoutTokens } from "@/lib/skins/tokens";

type LayoutControlsProps = {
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
  return (
    <fieldset className="grid gap-2">
      <legend className="text-sm font-medium text-clad-ink">{label}</legend>
      <div className="flex flex-wrap gap-2">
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
    </fieldset>
  );
}

export function LayoutControls({
  values,
  onChange,
  disabled = false,
}: LayoutControlsProps) {
  return (
    <div className="mt-4 grid gap-8">
      {LAYOUT_FIELD_GROUPS.map((group) => (
        <section key={group.title} className="grid gap-5">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-clad-ink-muted">
            {group.title}
          </h4>
          {group.fields.map((key) => (
            <OptionGrid
              key={key}
              label={LAYOUT_FIELD_LABELS[key]}
              options={LAYOUT_OPTIONS_BY_FIELD[key]}
              value={values[key]}
              onChange={(value) => onChange(key, value)}
              disabled={disabled}
            />
          ))}
        </section>
      ))}
    </div>
  );
}
