"use client";

import { useEffect, useMemo, useState } from "react";

import { Input } from "@/components/ui/input";
import { PROFILE_ACCENT_PRESETS } from "@/lib/fonts/profile-font-meta";
import { buildGradientCss } from "@/lib/skins/background-config";
import { cn } from "@/lib/utils";

export function normalizeHexColor(value: string): string | null {
  const trimmed = value.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) {
    return trimmed.toUpperCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(trimmed)) {
    return `#${trimmed.toUpperCase()}`;
  }
  return null;
}

function hexForNativeInput(value: string, fallback: string): string {
  return (
    normalizeHexColor(value) ??
    normalizeHexColor(fallback) ??
    "#5B4FE8"
  );
}

function colorsMatch(a: string, b: string): boolean {
  const hexA = normalizeHexColor(a);
  const hexB = normalizeHexColor(b);
  if (hexA && hexB) return hexA === hexB;
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

export type GradientPickerValue = {
  from: string | null;
  to: string | null;
  angle: number;
  customGradient?: string | null;
};

export type GradientPickerFallbacks = {
  from: string;
  to: string;
  angle: number;
  canvas?: string;
};

type ColorStopEditorProps = {
  label: string;
  value: string | null;
  fallback: string;
  onChange: (value: string) => void;
  presets?: readonly string[];
  disabled?: boolean;
};

function ColorStopEditor({
  label,
  value,
  fallback,
  onChange,
  presets = PROFILE_ACCENT_PRESETS,
  disabled = false,
}: ColorStopEditorProps) {
  const displayValue = value ?? fallback;
  const [hexDraft, setHexDraft] = useState(displayValue);

  useEffect(() => {
    setHexDraft(displayValue);
  }, [displayValue]);

  const pickerValue = hexForNativeInput(displayValue, fallback);

  function commitHexDraft() {
    const normalized = normalizeHexColor(hexDraft);
    if (normalized) {
      onChange(normalized);
      return;
    }

    const trimmed = hexDraft.trim();
    if (
      trimmed.startsWith("rgba(") ||
      trimmed.startsWith("rgb(") ||
      trimmed.startsWith("hsl(")
    ) {
      onChange(trimmed);
      return;
    }

    setHexDraft(displayValue);
  }

  return (
    <div className="rounded-clad-md border border-clad-border bg-clad-surface-2/60 p-3">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-clad-ink-muted">
        {label}
      </p>
      <div className="mb-2 flex flex-wrap gap-1.5">
        {presets.slice(0, 8).map((color) => {
          const selected = colorsMatch(displayValue, color);
          return (
            <button
              key={color}
              type="button"
              disabled={disabled}
              onClick={() => onChange(color)}
              className={cn(
                "h-6 w-6 cursor-pointer rounded-full border transition-all",
                "disabled:cursor-not-allowed disabled:opacity-60",
                selected
                  ? "border-clad-ink scale-110 shadow-[0_0_0_2px_var(--clad-surface),0_0_0_3px_var(--clad-accent)]"
                  : "border-transparent hover:scale-105",
              )}
              style={{ backgroundColor: color }}
              aria-label={`${label} ${color}`}
              aria-pressed={selected}
            />
          );
        })}
      </div>
      <div className="flex items-center gap-2">
        <label className="relative shrink-0 cursor-pointer">
          <span
            className="block h-9 w-9 overflow-hidden rounded-clad-sm border border-clad-border-strong shadow-inner"
            style={{ backgroundColor: displayValue }}
          />
          <input
            type="color"
            value={pickerValue}
            disabled={disabled}
            onChange={(event) => onChange(event.target.value.toUpperCase())}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
            aria-label={`Pick ${label}`}
          />
        </label>
        <Input
          value={hexDraft}
          disabled={disabled}
          onChange={(event) => setHexDraft(event.target.value)}
          onBlur={commitHexDraft}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              commitHexDraft();
            }
          }}
          placeholder={normalizeHexColor(fallback) ?? fallback}
          className="h-9 font-mono text-xs uppercase"
          spellCheck={false}
          aria-label={`${label} value`}
        />
      </div>
    </div>
  );
}

const GRADIENT_ANGLE_PRESETS = [
  { angle: 0, label: "↑" },
  { angle: 45, label: "↗" },
  { angle: 90, label: "→" },
  { angle: 135, label: "↘" },
  { angle: 180, label: "↓" },
  { angle: 225, label: "↙" },
  { angle: 270, label: "←" },
  { angle: 315, label: "↖" },
] as const;

const GRADIENT_STYLE_PRESETS: {
  label: string;
  from: string;
  to: string;
  angle: number;
}[] = [
  { label: "Sunset", from: "#F59E0B", to: "#EC4899", angle: 135 },
  { label: "Ocean", from: "#0EA5E9", to: "#6366F1", angle: 160 },
  { label: "Forest", from: "#059669", to: "#0F766E", angle: 145 },
  { label: "Midnight", from: "#0A0A0F", to: "#1E1B4B", angle: 180 },
  { label: "Aurora", from: "#22D3EE", to: "#A855F7", angle: 120 },
  { label: "Ember", from: "#DC2626", to: "#F97316", angle: 90 },
];

type GradientPickerProps = {
  label?: string;
  description?: string;
  value: GradientPickerValue;
  fallbacks: GradientPickerFallbacks;
  onChange: (patch: Partial<GradientPickerValue>) => void;
  disabled?: boolean;
  className?: string;
};

export function GradientPicker({
  label = "Gradient",
  description,
  value,
  fallbacks,
  onChange,
  disabled = false,
  className,
}: GradientPickerProps) {
  const [mode, setMode] = useState<"visual" | "css">(
    value.customGradient?.trim() ? "css" : "visual",
  );

  const from = value.from ?? fallbacks.from;
  const to = value.to ?? fallbacks.to;
  const angle = value.angle ?? fallbacks.angle;

  const previewCss = useMemo(() => {
    if (mode === "css" && value.customGradient?.trim()) {
      return value.customGradient.trim();
    }
    return buildGradientCss(
      {
        type: "gradient",
        gradientFrom: from,
        gradientTo: to,
        gradientAngle: angle,
      },
      fallbacks.canvas ?? fallbacks.from,
    );
  }, [mode, value.customGradient, from, to, angle, fallbacks.canvas, fallbacks.from]);

  function patchVisual(next: Partial<GradientPickerValue>) {
    onChange({ ...next, customGradient: null });
  }

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-clad-ink">{label}</p>
          {description ? (
            <p className="mt-0.5 text-xs text-clad-ink-muted">{description}</p>
          ) : null}
        </div>
        <div className="flex rounded-clad-md border border-clad-border bg-clad-surface-2 p-0.5">
          {(["visual", "css"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              disabled={disabled}
              onClick={() => setMode(tab)}
              className={cn(
                "rounded-clad-sm px-2.5 py-1 text-xs font-medium capitalize transition-colors",
                "disabled:cursor-not-allowed disabled:opacity-60",
                mode === tab
                  ? "bg-clad-accent text-white"
                  : "text-clad-ink-muted hover:text-clad-ink",
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div
        className="relative h-24 overflow-hidden rounded-clad-lg border border-clad-border shadow-inner"
        style={{ background: previewCss }}
        aria-hidden
      />

      {mode === "visual" ? (
        <>
          <div className="flex flex-wrap gap-2">
            {GRADIENT_STYLE_PRESETS.map((preset) => {
              const active =
                colorsMatch(from, preset.from) &&
                colorsMatch(to, preset.to) &&
                angle === preset.angle;
              return (
                <button
                  key={preset.label}
                  type="button"
                  disabled={disabled}
                  onClick={() =>
                    patchVisual({
                      from: preset.from,
                      to: preset.to,
                      angle: preset.angle,
                    })
                  }
                  className={cn(
                    "overflow-hidden rounded-full border px-0.5 py-0.5 pr-2.5 transition-all",
                    "disabled:cursor-not-allowed disabled:opacity-60",
                    active
                      ? "border-clad-accent shadow-[0_0_0_1px_var(--clad-accent)]"
                      : "border-clad-border hover:border-clad-accent/40",
                  )}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className="block h-6 w-10 rounded-full"
                      style={{
                        background: `linear-gradient(${preset.angle}deg, ${preset.from}, ${preset.to})`,
                      }}
                    />
                    <span className="text-xs font-medium text-clad-ink">
                      {preset.label}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="rounded-clad-md border border-clad-border bg-clad-surface-2/40 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-clad-ink-muted">
                Direction
              </span>
              <span className="font-mono text-xs text-clad-ink">{angle}°</span>
            </div>
            <div className="mb-3 flex flex-wrap gap-1.5">
              {GRADIENT_ANGLE_PRESETS.map((preset) => (
                <button
                  key={preset.angle}
                  type="button"
                  disabled={disabled}
                  onClick={() => patchVisual({ angle: preset.angle })}
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-clad-sm border text-sm transition-all",
                    "disabled:cursor-not-allowed disabled:opacity-60",
                    angle === preset.angle
                      ? "border-clad-accent bg-clad-accent-subtle text-clad-accent"
                      : "border-clad-border bg-clad-surface text-clad-ink-muted hover:border-clad-accent/30 hover:text-clad-ink",
                  )}
                  aria-label={`${preset.angle} degrees`}
                  aria-pressed={angle === preset.angle}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <input
              type="range"
              min={0}
              max={360}
              step={1}
              value={angle}
              disabled={disabled}
              onChange={(event) =>
                patchVisual({ angle: Number(event.target.value) })
              }
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-clad-border accent-clad-accent disabled:cursor-not-allowed disabled:opacity-60 [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-clad-accent"
              aria-label="Gradient angle"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <ColorStopEditor
              label="Start"
              value={value.from}
              fallback={fallbacks.from}
              disabled={disabled}
              onChange={(next) => patchVisual({ from: next })}
            />
            <ColorStopEditor
              label="End"
              value={value.to}
              fallback={fallbacks.to}
              disabled={disabled}
              onChange={(next) => patchVisual({ to: next })}
            />
          </div>
        </>
      ) : (
        <label className="grid gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-clad-ink-muted">
            Custom CSS
          </span>
          <Input
            value={value.customGradient ?? ""}
            disabled={disabled}
            placeholder="linear-gradient(180deg, #0a0a0f 0%, #1a1a24 100%)"
            onChange={(event) =>
              onChange({ customGradient: event.target.value || null })
            }
            className="font-mono text-xs"
            spellCheck={false}
          />
          <p className="text-[11px] text-clad-ink-muted">
            Supports any valid CSS background-image value.
          </p>
        </label>
      )}
    </div>
  );
}

type SolidColorPickerProps = {
  isGradient?: false;
  label: string;
  description?: string;
  value: string | null;
  fallback: string;
  onChange: (value: string | null) => void;
  presets?: readonly string[];
  resetLabel?: string;
  allowReset?: boolean;
  disabled?: boolean;
  className?: string;
};

type GradientColorPickerProps = {
  isGradient: true;
  label?: string;
  description?: string;
  gradientValue: GradientPickerValue;
  gradientFallbacks: GradientPickerFallbacks;
  onGradientChange: (patch: Partial<GradientPickerValue>) => void;
  disabled?: boolean;
  className?: string;
};

export type ColorPickerProps = SolidColorPickerProps | GradientColorPickerProps;

export function ColorPicker(props: ColorPickerProps) {
  if (props.isGradient) {
    return (
      <GradientPicker
        label={props.label}
        description={props.description}
        value={props.gradientValue}
        fallbacks={props.gradientFallbacks}
        onChange={props.onGradientChange}
        disabled={props.disabled}
        className={props.className}
      />
    );
  }

  const {
    label,
    description,
    value,
    fallback,
    onChange,
    presets = PROFILE_ACCENT_PRESETS,
    resetLabel = "Skin default",
    allowReset = true,
    disabled = false,
    className,
  } = props;

  const displayValue = value ?? fallback;
  const [hexDraft, setHexDraft] = useState(displayValue);

  useEffect(() => {
    setHexDraft(displayValue);
  }, [displayValue]);

  const pickerValue = hexForNativeInput(displayValue, fallback);
  const resetActive = allowReset && value === null;

  function commitHexDraft() {
    if (!hexDraft.trim()) {
      if (allowReset) onChange(null);
      return;
    }

    const normalized = normalizeHexColor(hexDraft);
    if (normalized) {
      onChange(normalized);
      return;
    }

    const trimmed = hexDraft.trim();
    if (
      trimmed.startsWith("rgba(") ||
      trimmed.startsWith("rgb(") ||
      trimmed.startsWith("hsl(")
    ) {
      onChange(trimmed);
      return;
    }

    setHexDraft(displayValue);
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div>
        <p className="text-sm font-medium capitalize text-clad-ink">{label}</p>
        {description ? (
          <p className="mt-0.5 text-xs text-clad-ink-muted">{description}</p>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2">
        {allowReset ? (
          <button
            type="button"
            disabled={disabled}
            onClick={() => onChange(null)}
            className={cn(
              "flex h-9 cursor-pointer items-center rounded-full border px-3 text-xs font-medium transition-all",
              "disabled:cursor-not-allowed disabled:opacity-60",
              resetActive
                ? "border-clad-accent bg-clad-accent-subtle text-clad-accent"
                : "border-clad-border bg-clad-surface-2 text-clad-ink-muted hover:border-clad-accent/30",
            )}
          >
            {resetLabel}
          </button>
        ) : null}

        {presets.map((color) => {
          const selected = value !== null && colorsMatch(value, color);
          return (
            <button
              key={color}
              type="button"
              disabled={disabled}
              onClick={() => onChange(color)}
              className={cn(
                "h-9 w-9 cursor-pointer rounded-full border-2 transition-all",
                "disabled:cursor-not-allowed disabled:opacity-60",
                selected
                  ? "border-clad-ink scale-110 shadow-[0_0_0_2px_var(--clad-surface),0_0_0_4px_var(--clad-accent)]"
                  : "border-transparent hover:scale-105",
              )}
              style={{ backgroundColor: color }}
              aria-label={`${label} ${color}`}
              aria-pressed={selected}
            />
          );
        })}
      </div>

      <div className="flex items-center gap-2">
        <label className="relative shrink-0 cursor-pointer">
          <span
            className="block h-12 w-12 overflow-hidden rounded-clad-md border border-clad-border-strong shadow-inner"
            style={{ backgroundColor: displayValue }}
          />
          <input
            type="color"
            value={pickerValue}
            disabled={disabled}
            onChange={(event) => onChange(event.target.value.toUpperCase())}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
            aria-label={`Pick ${label}`}
          />
        </label>
        <Input
          value={hexDraft}
          disabled={disabled}
          onChange={(event) => setHexDraft(event.target.value)}
          onBlur={commitHexDraft}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              commitHexDraft();
            }
          }}
          placeholder={normalizeHexColor(fallback) ?? fallback}
          className="font-mono uppercase"
          spellCheck={false}
          aria-label={`${label} value`}
        />
      </div>
    </div>
  );
}
