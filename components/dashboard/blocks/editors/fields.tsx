"use client";

import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export function Field({
  label,
  hint,
  children,
}: {
  label?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      {label ? (
        <label className="text-sm font-medium text-clad-ink">{label}</label>
      ) : null}
      {children}
      {hint ? <p className="text-xs text-clad-ink-muted">{hint}</p> : null}
    </div>
  );
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  maxLength,
  hint,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  hint?: string;
  type?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      <Input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
      />
    </Field>
  );
}

export function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
  maxLength,
  hint,
  rows,
}: {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  hint?: string;
  rows?: number;
}) {
  return (
    <Field label={label} hint={hint}>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        rows={rows ?? 3}
        className="flex w-full rounded-clad-md border border-clad-border-strong bg-clad-surface px-4 py-3 text-sm text-clad-ink transition-colors placeholder:text-clad-ink-muted focus-visible:border-clad-accent focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-clad-accent/15"
      />
    </Field>
  );
}

export function PillSelect<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <Field label={label}>
      <div className="flex items-center gap-1 rounded-full border border-clad-border bg-clad-surface-2/80 p-1">
        {options.map((option) => (
          <button
            key={String(option.value)}
            type="button"
            onClick={() => onChange(option.value)}
            className={cn(
              "flex-1 cursor-pointer rounded-full px-3 py-1.5 text-center text-xs font-medium transition-all",
              value === option.value
                ? "bg-clad-surface text-clad-ink shadow-[0_2px_8px_var(--clad-shadow-layer)]"
                : "text-clad-ink-muted hover:text-clad-ink",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </Field>
  );
}

export function SwitchField({
  label,
  description,
  checked,
  onCheckedChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-clad-md border border-clad-border bg-clad-surface-2/50 px-3.5 py-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-clad-ink">{label}</p>
        {description ? (
          <p className="mt-0.5 text-xs text-clad-ink-muted">{description}</p>
        ) : null}
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} aria-label={label} />
    </div>
  );
}
