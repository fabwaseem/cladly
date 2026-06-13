"use client";

import { ArrowCounterClockwise } from "@phosphor-icons/react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { PROFILE_ACCENT_PRESETS } from "@/lib/fonts/profile-font-meta";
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

export function colorOverrideValuesEqual(
  current: string | null,
  next: string | null,
): boolean {
  if (current === next) return true;
  if (current === null || next === null) return false;
  return colorsMatch(current, next);
}

const NATIVE_COLOR_PICK_DEBOUNCE_MS = 200;

function NativeColorInput({
  remountKey,
  displayValue,
  fallback,
  disabled,
  ariaLabel,
  swatchClassName,
  onPick,
  onPreviewChange,
}: {
  remountKey: string;
  displayValue: string;
  fallback: string;
  disabled?: boolean;
  ariaLabel: string;
  swatchClassName: string;
  onPick: (value: string) => void;
  onPreviewChange?: (value: string) => void;
}) {
  const pickerValue = hexForNativeInput(displayValue, fallback);
  const [previewColor, setPreviewColor] = useState(displayValue);
  const pendingPickRef = useRef<string | null>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onPickRef = useRef(onPick);
  const onPreviewChangeRef = useRef(onPreviewChange);
  const committedValueRef = useRef(displayValue);

  onPickRef.current = onPick;
  onPreviewChangeRef.current = onPreviewChange;

  useEffect(() => {
    committedValueRef.current = displayValue;
    setPreviewColor(displayValue);
  }, [displayValue]);

  const flushPick = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }

    const pending = pendingPickRef.current;
    if (!pending) return;
    pendingPickRef.current = null;

    if (colorsMatch(pending, committedValueRef.current)) return;

    committedValueRef.current = pending;
    onPickRef.current(pending);
  }, []);

  const queuePick = useCallback(
    (nextRaw: string) => {
      const next = nextRaw.toUpperCase();
      pendingPickRef.current = next;
      setPreviewColor(next);
      onPreviewChangeRef.current?.(next);

      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = setTimeout(
        flushPick,
        NATIVE_COLOR_PICK_DEBOUNCE_MS,
      );
    },
    [flushPick],
  );

  useEffect(
    () => () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      const pending = pendingPickRef.current;
      if (!pending) return;
      pendingPickRef.current = null;
      if (!colorsMatch(pending, committedValueRef.current)) {
        committedValueRef.current = pending;
        onPickRef.current(pending);
      }
    },
    [],
  );

  return (
    <label className="relative shrink-0 cursor-pointer">
      <span
        className={swatchClassName}
        style={{ backgroundColor: previewColor }}
      />
      <input
        key={remountKey}
        type="color"
        defaultValue={pickerValue}
        disabled={disabled}
        onChange={(event) => queuePick(event.target.value)}
        onBlur={flushPick}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
        aria-label={ariaLabel}
      />
    </label>
  );
}

type ColorPickerVariant = "default" | "compact";

const COLOR_PICKER_VARIANT_STYLES: Record<
  ColorPickerVariant,
  {
    swatch: string;
    swatchPx: number;
    gapPx: number;
    defaultButton: string;
    defaultIcon: string;
    preview: string;
    hexInput: string;
    presetGap: string;
    sectionGap: string;
    label: string;
  }
> = {
  default: {
    swatch: "h-9 w-9",
    swatchPx: 36,
    gapPx: 8,
    defaultButton: "h-9 w-9",
    defaultIcon: "h-4 w-4",
    preview: "h-12 w-12 rounded-clad-md",
    hexInput: "font-mono uppercase",
    presetGap: "gap-2",
    sectionGap: "space-y-3",
    label: "text-sm font-medium capitalize text-clad-ink",
  },
  compact: {
    swatch: "h-7 w-7",
    swatchPx: 28,
    gapPx: 6,
    defaultButton: "h-7 w-7",
    defaultIcon: "h-3.5 w-3.5",
    preview: "h-8 w-8 rounded-clad-sm",
    hexInput: "h-8 font-mono text-xs uppercase",
    presetGap: "gap-1.5",
    sectionGap: "space-y-2",
    label: "text-xs font-medium text-clad-ink",
  },
};

function useInlineItemCapacity(
  containerRef: React.RefObject<HTMLElement | null>,
  {
    itemSize,
    gap,
    leadingSize = 0,
    total,
  }: {
    itemSize: number;
    gap: number;
    leadingSize?: number;
    total: number;
  },
) {
  const [visible, setVisible] = useState(total);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const recalculate = () => {
      const width = el.getBoundingClientRect().width;
      if (width <= 0) return;

      const available = width - leadingSize;
      const step = itemSize + gap;
      const fit =
        available < itemSize ? 0 : Math.floor((available + gap) / step);

      setVisible(Math.min(Math.max(0, fit), total));
    };

    recalculate();
    const observer = new ResizeObserver(recalculate);
    observer.observe(el);
    return () => observer.disconnect();
  }, [containerRef, gap, itemSize, leadingSize, total]);

  return visible;
}

function prioritizeSelectedPreset(
  presets: readonly string[],
  visibleCount: number,
  selected: string | null,
): readonly string[] {
  if (visibleCount <= 0) return [];

  const sliced = presets.slice(0, visibleCount);
  if (!selected) return sliced;

  const selectedIndex = presets.findIndex((color) => colorsMatch(color, selected));
  if (selectedIndex === -1 || selectedIndex < visibleCount) {
    return sliced;
  }

  return [...sliced.slice(0, visibleCount - 1), presets[selectedIndex]!];
}

function ColorPresetRow({
  presets,
  value,
  onSelect,
  variant,
  allowReset = false,
  onReset,
  resetActive = false,
  resetLabel = "Skin default",
  disabled,
  label,
}: {
  presets: readonly string[];
  value: string | null;
  onSelect: (color: string) => void;
  variant: ColorPickerVariant;
  allowReset?: boolean;
  onReset?: () => void;
  resetActive?: boolean;
  resetLabel?: string;
  disabled?: boolean;
  label: string;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  const styles = COLOR_PICKER_VARIANT_STYLES[variant];
  const leadingSize = allowReset ? styles.swatchPx : 0;
  const visibleCount = useInlineItemCapacity(rowRef, {
    itemSize: styles.swatchPx,
    gap: styles.gapPx,
    leadingSize: allowReset ? leadingSize + styles.gapPx : 0,
    total: presets.length,
  });

  const visiblePresets = useMemo(
    () => prioritizeSelectedPreset(presets, visibleCount, value),
    [presets, value, visibleCount],
  );

  return (
    <div
      ref={rowRef}
      className={cn("flex flex-nowrap items-center py-1", styles.presetGap)}
    >
      {allowReset && onReset ? (
        <SkinDefaultButton
          active={resetActive}
          disabled={disabled}
          onClick={onReset}
          variant={variant}
          resetLabel={resetLabel}
        />
      ) : null}

      {visiblePresets.map((color) => (
        <PresetSwatch
          key={color}
          color={color}
          selected={value !== null && colorsMatch(value, color)}
          disabled={disabled}
          onClick={() => onSelect(color)}
          variant={variant}
          label={label}
        />
      ))}
    </div>
  );
}

function GradientColorStop({
  label,
  value,
  fallback,
  onChange,
  disabled = false,
}: {
  label: string;
  value: string | null;
  fallback: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  const displayValue = value ?? fallback;
  const [hexDraft, setHexDraft] = useState(displayValue);
  const [nativeSyncKey, setNativeSyncKey] = useState(0);

  useEffect(() => {
    setHexDraft(displayValue);
  }, [displayValue]);

  function bumpNativeInput() {
    setNativeSyncKey((key) => key + 1);
  }

  function commitHexDraft() {
    const normalized = normalizeHexColor(hexDraft);
    if (normalized) {
      onChange(normalized);
      bumpNativeInput();
      return;
    }

    const trimmed = hexDraft.trim();
    if (
      trimmed.startsWith("rgba(") ||
      trimmed.startsWith("rgb(") ||
      trimmed.startsWith("hsl(") ||
      trimmed.startsWith("color-mix(")
    ) {
      onChange(trimmed);
      bumpNativeInput();
      return;
    }

    setHexDraft(displayValue);
  }

  return (
    <div className="grid gap-2">
      <p className="text-xs font-medium text-clad-ink">{label}</p>
      <div className="flex items-center gap-2">
        <NativeColorInput
          remountKey={`${label}-${nativeSyncKey}`}
          displayValue={displayValue}
          fallback={fallback}
          disabled={disabled}
          ariaLabel={`Pick ${label} color`}
          swatchClassName="block h-8 w-8 overflow-hidden rounded-clad-sm border border-clad-border-strong shadow-inner"
          onPick={onChange}
          onPreviewChange={setHexDraft}
        />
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
          className="h-8 font-mono text-xs uppercase"
          spellCheck={false}
          aria-label={`${label} hex value`}
        />
      </div>
    </div>
  );
}

export function ColorTokenRow({
  label,
  value,
  fallback,
  onChange,
  disabled = false,
  resetLabel = "Skin default",
}: {
  label: string;
  value: string | null;
  fallback: string;
  onChange: (value: string | null) => void;
  disabled?: boolean;
  resetLabel?: string;
}) {
  const displayValue = value ?? fallback;
  const [hexDraft, setHexDraft] = useState(displayValue);
  const modified = value !== null;
  const [nativeSyncKey, setNativeSyncKey] = useState(0);

  useEffect(() => {
    setHexDraft(displayValue);
  }, [displayValue]);

  function bumpNativeInput() {
    setNativeSyncKey((key) => key + 1);
  }

  function commitHexDraft() {
    if (!hexDraft.trim()) {
      onChange(null);
      bumpNativeInput();
      return;
    }

    const normalized = normalizeHexColor(hexDraft);
    if (normalized) {
      onChange(normalized);
      bumpNativeInput();
      return;
    }

    const trimmed = hexDraft.trim();
    if (
      trimmed.startsWith("rgba(") ||
      trimmed.startsWith("rgb(") ||
      trimmed.startsWith("hsl(") ||
      trimmed.startsWith("color-mix(")
    ) {
      onChange(trimmed);
      bumpNativeInput();
      return;
    }

    setHexDraft(displayValue);
  }

  return (
    <div className="flex items-center gap-3 py-2">
      <span className="w-24 shrink-0 text-sm text-clad-ink">{label}</span>
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <NativeColorInput
          remountKey={`${label}-${nativeSyncKey}`}
          displayValue={displayValue}
          fallback={fallback}
          disabled={disabled}
          ariaLabel={`Pick ${label}`}
          swatchClassName="block h-8 w-8 overflow-hidden rounded-clad-sm border border-clad-border-strong shadow-inner"
          onPick={onChange}
          onPreviewChange={setHexDraft}
        />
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
          className="h-8 min-w-0 flex-1 font-mono text-xs uppercase"
          spellCheck={false}
          aria-label={`${label} value`}
        />
        {modified ? (
          <SkinDefaultButton
            active={false}
            disabled={disabled}
            onClick={() => {
              onChange(null);
              bumpNativeInput();
            }}
            variant="compact"
            resetLabel={resetLabel}
          />
        ) : (
          <span className="h-7 w-7 shrink-0" aria-hidden />
        )}
      </div>
    </div>
  );
}

function SkinDefaultButton({
  active,
  disabled,
  onClick,
  variant,
  resetLabel,
}: {
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
  variant: ColorPickerVariant;
  resetLabel: string;
}) {
  const styles = COLOR_PICKER_VARIANT_STYLES[variant];

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex shrink-0 cursor-pointer items-center justify-center rounded-full border transition-all",
        styles.defaultButton,
        "disabled:cursor-not-allowed disabled:opacity-60",
        active
          ? "border-clad-accent bg-clad-accent-subtle text-clad-accent shadow-[0_0_0_1px_var(--clad-accent)]"
          : "border-clad-border bg-clad-surface-2 text-clad-ink-muted hover:border-clad-accent/30 hover:text-clad-ink",
      )}
      aria-label={resetLabel}
      aria-pressed={active}
      title={resetLabel}
    >
      <ArrowCounterClockwise className={styles.defaultIcon} weight={active ? "bold" : "regular"} />
    </button>
  );
}

function PresetSwatch({
  color,
  selected,
  disabled,
  onClick,
  variant,
  label,
}: {
  color: string;
  selected: boolean;
  disabled?: boolean;
  onClick: () => void;
  variant: ColorPickerVariant;
  label: string;
}) {
  const styles = COLOR_PICKER_VARIANT_STYLES[variant];

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "shrink-0 cursor-pointer rounded-full border-2 transition-all",
        styles.swatch,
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
  const [cssMode, setCssMode] = useState(Boolean(value.customGradient?.trim()));

  const angle = value.angle ?? fallbacks.angle;

  function patchVisual(next: Partial<GradientPickerValue>) {
    onChange({ ...next, customGradient: null });
    setCssMode(false);
  }

  if (cssMode) {
    return (
      <div className={cn("space-y-3", className)}>
        <div>
          <p className="text-sm font-medium text-clad-ink">{label}</p>
          {description ? (
            <p className="mt-0.5 text-xs text-clad-ink-muted">{description}</p>
          ) : null}
        </div>

        <label className="grid gap-2">
          <span className="text-xs font-medium text-clad-ink">Custom CSS</span>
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
        </label>

        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            setCssMode(false);
            onChange({ customGradient: null });
          }}
          className="text-xs font-medium text-clad-accent hover:underline disabled:opacity-60"
        >
          Back to visual editor
        </button>
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      <div>
        <p className="text-sm font-medium text-clad-ink">{label}</p>
        {description ? (
          <p className="mt-0.5 text-xs text-clad-ink-muted">{description}</p>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <GradientColorStop
          label="Start"
          value={value.from}
          fallback={fallbacks.from}
          disabled={disabled}
          onChange={(next) => patchVisual({ from: next })}
        />
        <GradientColorStop
          label="End"
          value={value.to}
          fallback={fallbacks.to}
          disabled={disabled}
          onChange={(next) => patchVisual({ to: next })}
        />
      </div>

      <div className="grid gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-clad-ink">Angle</span>
          <span className="font-mono text-xs text-clad-ink-muted">{angle}°</span>
        </div>
        <Slider
          value={angle}
          onValueChange={(next) => patchVisual({ angle: next })}
          min={0}
          max={360}
          step={1}
          disabled={disabled}
          aria-label="Gradient angle"
        />
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={() => setCssMode(true)}
        className="text-xs font-medium text-clad-ink-muted transition-colors hover:text-clad-accent disabled:opacity-60"
      >
        Use custom CSS
      </button>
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
  variant?: ColorPickerVariant;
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
    variant = "default",
  } = props;

  const styles = COLOR_PICKER_VARIANT_STYLES[variant];
  const displayValue = value ?? fallback;
  const [hexDraft, setHexDraft] = useState(displayValue);
  const [nativeSyncKey, setNativeSyncKey] = useState(0);

  useEffect(() => {
    setHexDraft(displayValue);
  }, [displayValue]);

  const resetActive = allowReset && value === null;

  function bumpNativeInput() {
    setNativeSyncKey((key) => key + 1);
  }

  function commitHexDraft() {
    if (!hexDraft.trim()) {
      if (allowReset) {
        onChange(null);
        bumpNativeInput();
      }
      return;
    }

    const normalized = normalizeHexColor(hexDraft);
    if (normalized) {
      onChange(normalized);
      bumpNativeInput();
      return;
    }

    const trimmed = hexDraft.trim();
    if (
      trimmed.startsWith("rgba(") ||
      trimmed.startsWith("rgb(") ||
      trimmed.startsWith("hsl(") ||
      trimmed.startsWith("color-mix(")
    ) {
      onChange(trimmed);
      bumpNativeInput();
      return;
    }

    setHexDraft(displayValue);
  }

  return (
    <div className={cn(styles.sectionGap, className)}>
      <div>
        <p className={styles.label}>{label}</p>
        {description ? (
          <p className="mt-0.5 text-xs text-clad-ink-muted">{description}</p>
        ) : null}
      </div>

      <ColorPresetRow
        presets={presets}
        value={value}
        onSelect={(next) => {
          onChange(next);
          bumpNativeInput();
        }}
        variant={variant}
        allowReset={allowReset}
        onReset={() => {
          onChange(null);
          bumpNativeInput();
        }}
        resetActive={resetActive}
        resetLabel={resetLabel}
        disabled={disabled}
        label={label}
      />

      <div className="flex items-center gap-2">
        <NativeColorInput
          remountKey={`${label}-${nativeSyncKey}`}
          displayValue={displayValue}
          fallback={fallback}
          disabled={disabled}
          ariaLabel={`Pick ${label}`}
          swatchClassName={cn(
            "block overflow-hidden border border-clad-border-strong shadow-inner",
            styles.preview,
          )}
          onPick={onChange}
          onPreviewChange={setHexDraft}
        />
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
          className={styles.hexInput}
          spellCheck={false}
          aria-label={`${label} value`}
        />
      </div>
    </div>
  );
}
