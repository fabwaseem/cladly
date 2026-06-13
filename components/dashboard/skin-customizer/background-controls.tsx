"use client";

import { ColorPicker } from "@/components/dashboard/color-picker";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import {
  BACKGROUND_TYPE_OPTIONS,
  PATTERN_REPEAT_OPTIONS,
  parseGradientDefaults,
} from "@/lib/skins/background-config";
import { COLOR_LABELS } from "@/lib/skins/customizer-config";
import type {
  PatternRepeat,
  SkinBackgroundTokens,
  SkinBackgroundType,
  SkinColorTokens,
} from "@/lib/skins/tokens";
import { cn } from "@/lib/utils";

type BackgroundControlsProps = {
  background: SkinBackgroundTokens;
  colors: SkinColorTokens;
  defaultColors: SkinColorTokens;
  colorOverrides: Partial<SkinColorTokens> | undefined;
  onBackgroundChange: <K extends keyof SkinBackgroundTokens>(
    key: K,
    value: SkinBackgroundTokens[K],
  ) => void;
  onBackgroundPatch: (patch: Partial<SkinBackgroundTokens>) => void;
  onColorChange: (key: keyof SkinColorTokens, value: string | null) => void;
  disabled?: boolean;
};

function SliderField({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
  disabled,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (value: number) => void;
  disabled?: boolean;
}) {
  return (
    <label className="grid gap-2 text-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="font-medium text-clad-ink">{label}</span>
        <span className="font-mono text-xs text-clad-ink-muted">
          {value}
          {unit ?? ""}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-2 w-full cursor-pointer accent-clad-accent disabled:cursor-not-allowed disabled:opacity-60"
      />
    </label>
  );
}

function BackgroundSliderField({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "px",
  onChange,
  disabled,
  ariaLabel,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
  disabled?: boolean;
  ariaLabel: string;
}) {
  return (
    <div className="rounded-clad-md border border-clad-border bg-clad-surface-2 px-4 py-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-clad-ink">{label}</p>
        <span className="rounded-full bg-clad-accent-subtle px-2.5 py-0.5 font-mono text-xs font-semibold text-clad-accent">
          {value}
          {unit}
        </span>
      </div>
      <Slider
        value={value}
        onValueChange={onChange}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        aria-label={ariaLabel}
      />
    </div>
  );
}

function NumberField({
  label,
  value,
  min,
  max,
  onChange,
  disabled,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}) {
  return (
    <label className="grid gap-1.5 text-sm">
      <span className="font-medium text-clad-ink">{label}</span>
      <Input
        type="number"
        min={min}
        max={max}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

export function BackgroundControls({
  background,
  colors,
  defaultColors,
  colorOverrides,
  onBackgroundChange,
  onBackgroundPatch,
  onColorChange,
  disabled = false,
}: BackgroundControlsProps) {
  const gradientDefaults = parseGradientDefaults(
    background.gradient,
    colors.canvas,
  );
  const gradientFrom =
    background.gradientFrom ?? gradientDefaults.gradientFrom ?? colors.canvas;
  const gradientTo =
    background.gradientTo ?? gradientDefaults.gradientTo ?? colors.canvas;
  const gradientAngle =
    background.gradientAngle ?? gradientDefaults.gradientAngle ?? 180;

  function setBackgroundType(type: SkinBackgroundType) {
    onBackgroundPatch({ type });
  }

  return (
    <div className="mt-4 grid gap-8">
      <div className="grid gap-3">
        <p
          id="background-type-label"
          className="text-sm font-medium text-clad-ink"
        >
          Background type
        </p>
        <div
          role="group"
          aria-labelledby="background-type-label"
          className="flex flex-wrap gap-2"
        >
          {BACKGROUND_TYPE_OPTIONS.map((option) => {
            const selected = background.type === option.value;
            return (
              <button
                key={option.value}
                type="button"
                disabled={disabled}
                onClick={() => setBackgroundType(option.value)}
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

      {background.type === "solid" ? (
        <ColorPicker
          label={COLOR_LABELS.canvas}
          value={colorOverrides?.canvas ?? null}
          fallback={defaultColors.canvas}
          onChange={(value) => onColorChange("canvas", value)}
          disabled={disabled}
        />
      ) : null}

      {background.type === "gradient" ? (
        <ColorPicker
          isGradient
          label="Gradient"
          gradientValue={{
            from: background.gradientFrom ?? null,
            to: background.gradientTo ?? null,
            angle: gradientAngle,
            customGradient: background.gradient ?? null,
          }}
          gradientFallbacks={{
            from: gradientFrom,
            to: gradientTo,
            angle: gradientAngle,
            canvas: colors.canvas,
          }}
          onGradientChange={(patch) => {
            onBackgroundPatch({
              ...(patch.from !== undefined
                ? { gradientFrom: patch.from ?? undefined }
                : {}),
              ...(patch.to !== undefined
                ? { gradientTo: patch.to ?? undefined }
                : {}),
              ...(patch.angle !== undefined
                ? { gradientAngle: patch.angle }
                : {}),
              ...(patch.customGradient !== undefined
                ? { gradient: patch.customGradient ?? undefined }
                : patch.from !== undefined ||
                    patch.to !== undefined ||
                    patch.angle !== undefined
                  ? { gradient: undefined }
                  : {}),
            });
          }}
          disabled={disabled}
        />
      ) : null}

      {background.type === "grid" ? (
        <section className="grid gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <ColorPicker
              variant="compact"
              label="Background color"
              value={colorOverrides?.canvas ?? null}
              fallback={defaultColors.canvas}
              onChange={(value) => onColorChange("canvas", value)}
              disabled={disabled}
            />
            <ColorPicker
              variant="compact"
              label="Grid line color"
              value={colorOverrides?.grid ?? null}
              fallback={defaultColors.grid}
              onChange={(value) => onColorChange("grid", value)}
              disabled={disabled}
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <BackgroundSliderField
              label="Cell size"
              value={background.gridSize ?? 48}
              min={8}
              max={128}
              disabled={disabled}
              ariaLabel="Grid cell size"
              onChange={(value) => onBackgroundChange("gridSize", value)}
            />
            <BackgroundSliderField
              label="Line width"
              value={background.gridLineWidth ?? 1}
              min={1}
              max={4}
              disabled={disabled}
              ariaLabel="Grid line width"
              onChange={(value) => onBackgroundChange("gridLineWidth", value)}
            />
          </div>
        </section>
      ) : null}

      {background.type === "noise" ? (
        <section className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <SliderField
              label="Opacity"
              value={Math.round((background.noiseOpacity ?? 0.12) * 100)}
              min={0}
              max={40}
              step={1}
              unit="%"
              disabled={disabled}
              onChange={(value) =>
                onBackgroundChange("noiseOpacity", value / 100)
              }
            />
          </div>
          <SliderField
            label="Grain size"
            value={background.noiseFrequency ?? 0.85}
            min={0.3}
            max={1.5}
            step={0.05}
            disabled={disabled}
            onChange={(value) => onBackgroundChange("noiseFrequency", value)}
          />
          <NumberField
            label="Tile size (px)"
            value={background.noiseSize ?? 256}
            min={64}
            max={512}
            disabled={disabled}
            onChange={(value) => onBackgroundChange("noiseSize", value)}
          />
        </section>
      ) : null}

      {background.type === "pattern" ? (
        <section className="grid gap-5 sm:grid-cols-2">
          <label className="sm:col-span-2 grid gap-1.5 text-sm">
            <span className="font-medium text-clad-ink">Pattern URL or CSS</span>
            <Input
              value={background.patternUrl ?? ""}
              disabled={disabled}
              placeholder="https://… or url(…) / linear-gradient(…)"
              onChange={(event) =>
                onBackgroundChange("patternUrl", event.target.value)
              }
            />
          </label>
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-clad-ink">Pattern size</span>
            <Input
              value={background.patternSize ?? ""}
              disabled={disabled}
              placeholder="28px 28px"
              onChange={(event) => {
                const next = event.target.value.trim();
                onBackgroundChange(
                  "patternSize",
                  next && next !== "auto" ? next : undefined,
                );
              }}
            />
          </label>
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-clad-ink">Repeat</span>
            <select
              className="rounded-clad-md border border-clad-border bg-clad-surface px-3 py-2 text-sm"
              value={background.patternRepeat ?? "repeat"}
              disabled={disabled}
              onChange={(event) =>
                onBackgroundChange(
                  "patternRepeat",
                  event.target.value as PatternRepeat,
                )
              }
            >
              {PATTERN_REPEAT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </section>
      ) : null}
    </div>
  );
}
