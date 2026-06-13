"use client";

import { ColorTokenRow } from "@/components/dashboard/color-picker";
import {
  COLOR_GROUPS,
  COLOR_LABELS,
} from "@/lib/skins/customizer-config";
import type { SkinColorTokens } from "@/lib/skins/tokens";

type ColorControlsProps = {
  colorOverrides: Partial<SkinColorTokens> | undefined;
  defaultColors: SkinColorTokens;
  onChange: (key: keyof SkinColorTokens, value: string | null) => void;
  disabled?: boolean;
};

export function ColorControls({
  colorOverrides,
  defaultColors,
  onChange,
  disabled = false,
}: ColorControlsProps) {
  return (
    <div className="grid gap-5">
      {COLOR_GROUPS.map((group) => (
        <section key={group.id} className="grid gap-2">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-clad-ink-muted">
            {group.label}
          </h4>
          <div className="divide-y divide-clad-border rounded-clad-md border border-clad-border px-3">
            {group.keys.map((key) => (
              <ColorTokenRow
                key={key}
                label={COLOR_LABELS[key]}
                value={colorOverrides?.[key] ?? null}
                fallback={defaultColors[key]}
                onChange={(value) => onChange(key, value)}
                disabled={disabled}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
