"use client";

import { ColorTokenRow } from "@/components/dashboard/color-picker";
import { Input } from "@/components/ui/input";
import {
  getSkinCustomFieldsForSkin,
  type SkinCustomFieldDef,
} from "@/lib/skins/skin-custom-config";

type CustomControlsProps = {
  skinId: string;
  customOverrides: Record<string, string> | undefined;
  defaultCustom: Record<string, string> | undefined;
  onChange: (key: string, value: string | null) => void;
  disabled?: boolean;
};

function CustomFieldControl({
  field,
  value,
  fallback,
  onChange,
  disabled,
}: {
  field: SkinCustomFieldDef;
  value: string | null;
  fallback: string;
  onChange: (value: string | null) => void;
  disabled?: boolean;
}) {
  if (field.type === "color") {
    return (
      <ColorTokenRow
        label={field.label}
        value={value}
        fallback={fallback}
        onChange={onChange}
        disabled={disabled}
      />
    );
  }

  const displayValue = value ?? fallback;

  return (
    <div className="flex items-center gap-3 py-2">
      <span className="w-24 shrink-0 text-sm text-clad-ink">{field.label}</span>
      <Input
        value={displayValue}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value || null)}
        className="h-8 min-w-0 flex-1 font-mono text-xs"
        spellCheck={false}
        aria-label={field.label}
      />
    </div>
  );
}

export function CustomControls({
  skinId,
  customOverrides,
  defaultCustom,
  onChange,
  disabled = false,
}: CustomControlsProps) {
  const fields = getSkinCustomFieldsForSkin(skinId);

  if (fields.length === 0) return null;

  return (
    <div className="grid gap-5">
      <section className="grid gap-2">
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wide text-clad-ink-muted">
            Skin details
          </h4>
          <p className="mt-1 text-xs text-clad-ink-muted">
            Options unique to this skin&apos;s layout and materials.
          </p>
        </div>
        <div className="divide-y divide-clad-border rounded-clad-md border border-clad-border px-3">
          {fields.map((field) => (
            <CustomFieldControl
              key={field.key}
              field={field}
              value={customOverrides?.[field.key] ?? null}
              fallback={defaultCustom?.[field.key] ?? ""}
              onChange={(value) => onChange(field.key, value)}
              disabled={disabled}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
