"use client";

import {
  ACTION_BLOCK_APPEARANCE_OPTIONS,
  type ActionBlockAppearance,
} from "@/lib/blocks/appearance";
import { cn } from "@/lib/utils";

export function AppearanceField({
  value,
  onChange,
  disabled,
}: {
  value?: ActionBlockAppearance;
  onChange: (value: ActionBlockAppearance | undefined) => void;
  disabled?: boolean;
}) {
  const selected = value ?? "default";

  return (
    <fieldset className="grid gap-2">
      <legend className="text-sm font-medium text-clad-ink">Style</legend>
      <div className="flex flex-wrap gap-2">
        {ACTION_BLOCK_APPEARANCE_OPTIONS.map((option) => {
          const isSelected = option.value === selected;
          return (
            <button
              key={option.value}
              type="button"
              disabled={disabled}
              onClick={() =>
                onChange(option.value === "default" ? undefined : option.value)
              }
              className={cn(
                "min-w-[5.5rem] rounded-clad-md border px-3 py-2 text-left transition-all",
                "disabled:cursor-not-allowed disabled:opacity-60",
                isSelected
                  ? "border-clad-accent bg-clad-accent-subtle text-clad-accent shadow-[0_0_0_1px_var(--clad-accent)]"
                  : "border-clad-border bg-clad-surface-2 text-clad-ink hover:border-clad-accent/30",
              )}
              aria-pressed={isSelected}
            >
              <span className="block text-sm font-medium">{option.label}</span>
              <span className="mt-0.5 block text-[11px] text-clad-ink-muted">
                {option.description}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
