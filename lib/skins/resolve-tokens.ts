import type { CSSProperties } from "react";

import {
  buildGradientCss,
  buildNoiseDataUri,
  resolvedPatternSize,
} from "@/lib/skins/background-config";
import type {
  SkinColorTokens,
  SkinLayoutTokens,
  SkinTokens,
  SkinTypographyTokens,
  UserSkinCustomization,
} from "@/lib/skins/tokens";

export type SkinShellBackgroundStyle = Pick<
  CSSProperties,
  | "backgroundColor"
  | "backgroundImage"
  | "backgroundSize"
  | "backgroundRepeat"
  | "backgroundPosition"
>;

export function blockShapeToRadius(shape: SkinLayoutTokens["blockShape"]): string {
  const map: Record<SkinLayoutTokens["blockShape"], string> = {
    pill: "9999px",
    rounded: "12px",
    square: "0px",
    ghost: "0px",
    underline: "0px",
  };
  return map[shape] ?? "12px";
}

export function avatarShapeToRadius(
  shape: SkinLayoutTokens["avatarShape"],
): string {
  const map: Record<SkinLayoutTokens["avatarShape"], string> = {
    circle: "9999px",
    rounded: "12px",
    square: "4px",
  };
  return map[shape] ?? "9999px";
}

export function avatarSizeToValue(size: SkinLayoutTokens["avatarSize"]): string {
  const map: Record<SkinLayoutTokens["avatarSize"], string> = {
    sm: "3rem",
    md: "3.5rem",
    lg: "5rem",
  };
  return map[size] ?? "5rem";
}

export function blockSpacingToGapClass(
  spacing: SkinLayoutTokens["blockSpacing"],
): string {
  const map: Record<SkinLayoutTokens["blockSpacing"], string> = {
    compact: "gap-2",
    normal: "gap-2.5 sm:gap-3",
    relaxed: "gap-4",
  };
  return map[spacing] ?? "gap-2.5 sm:gap-3";
}

export function blockSpacingToPadding(
  spacing: SkinLayoutTokens["blockSpacing"],
): string {
  const map: Record<SkinLayoutTokens["blockSpacing"], string> = {
    compact: "10px 14px",
    normal: "14px 20px",
    relaxed: "18px 24px",
  };
  return map[spacing] ?? "14px 20px";
}

export function contentWidthToValue(
  width: SkinLayoutTokens["contentWidth"],
): string {
  const map: Record<SkinLayoutTokens["contentWidth"], string> = {
    sm: "480px",
    md: "512px",
    lg: "600px",
  };
  return map[width] ?? "512px";
}

function mergeSection<T extends object>(
  defaults: T,
  ...overrides: (Partial<T> | null | undefined)[]
): T {
  let result = { ...defaults };
  for (const override of overrides) {
    if (override) {
      result = { ...result, ...override };
    }
  }
  return result;
}

export function resolveTokens(
  skinDefaults: SkinTokens,
  userCustomization?: UserSkinCustomization | null,
): SkinTokens {
  return {
    ...skinDefaults,
    colors: mergeSection(skinDefaults.colors, userCustomization?.colors),
    typography: mergeSection(
      skinDefaults.typography,
      userCustomization?.typography,
    ),
    layout: mergeSection(skinDefaults.layout, userCustomization?.layout),
    background: mergeSection(
      skinDefaults.background,
      userCustomization?.background,
    ),
    custom: skinDefaults.custom,
  };
}

export function tokensToCssVars(tokens: SkinTokens): Record<string, string> {
  const { colors: c, typography: t, layout: l, background: bg } = tokens;

  return {
    "--skin-canvas": c.canvas,
    "--skin-surface": c.surface,
    "--skin-surface-alt": c.surfaceAlt,
    "--skin-overlay": c.overlay,
    "--skin-ink": c.ink,
    "--skin-ink-muted": c.inkMuted,
    "--skin-ink-subtle": c.inkSubtle,
    "--skin-accent": c.accent,
    "--skin-accent-fg": c.accentFg,
    "--skin-accent-muted": c.accentMuted,
    "--skin-border": c.border,
    "--skin-border-focus": c.borderFocus,
    "--skin-grid": c.grid,
    "--skin-shadow": c.shadow,
    "--skin-glow": c.glow,
    "--skin-font-display": t.fontDisplay,
    "--skin-font-body": t.fontBody,
    "--skin-font-mono": t.fontMono,
    "--skin-weight-display": String(t.weightDisplay),
    "--skin-weight-body": String(t.weightBody),
    "--skin-tracking-display": t.trackingDisplay,
    "--skin-tracking-label": t.trackingLabel,
    "--skin-line-height-body": String(t.lineHeightBody),
    "--skin-block-radius": blockShapeToRadius(l.blockShape),
    "--skin-block-padding": blockSpacingToPadding(l.blockSpacing),
    "--skin-content-width": contentWidthToValue(l.contentWidth),
    "--skin-avatar-radius": avatarShapeToRadius(l.avatarShape),
    "--skin-avatar-size": avatarSizeToValue(l.avatarSize),
    ...(bg.type === "grid"
      ? { "--skin-grid-size": `${bg.gridSize ?? 48}px` }
      : {}),
    ...(bg.gradient ? { "--skin-gradient": bg.gradient } : {}),
  };
}

export function tokensToCladBridge(tokens: SkinTokens): Record<string, string> {
  const { colors: c, typography: t, layout: l } = tokens;
  const accent = c.accent;
  const isLight =
    c.canvas.startsWith("#f") ||
    c.canvas.startsWith("#e") ||
    c.canvas.startsWith("#F") ||
    c.canvas.startsWith("#E");

  return {
    ...tokensToCssVars(tokens),
    "--clad-canvas": c.canvas,
    "--clad-surface": c.surface,
    "--clad-surface-2": c.surfaceAlt,
    "--clad-ink": c.ink,
    "--clad-ink-muted": c.inkMuted,
    "--clad-border": c.border,
    "--clad-border-strong": c.border,
    "--clad-shadow-layer": c.shadow,
    "--clad-accent": accent,
    "--clad-accent-subtle": c.accentMuted,
    "--clad-accent-mid": `color-mix(in srgb, ${accent} 82%, white)`,
    "--clad-accent-hover": `color-mix(in srgb, ${accent} 90%, black)`,
    "--clad-accent-glow": c.glow,
    "--clad-success": isLight ? "#1a8f5b" : "#4ade80",
    "--clad-error": isLight ? "#c93434" : "#f87171",
    "--radius-clad-sm": blockShapeToRadius(l.blockShape),
    "--radius-clad-md":
      l.blockShape === "pill"
        ? "9999px"
        : l.blockShape === "square"
          ? "0px"
          : "12px",
    "--radius-clad-lg":
      l.blockShape === "pill"
        ? "9999px"
        : l.blockShape === "square"
          ? "0px"
          : "16px",
    "--clad-block-font-display": t.fontDisplay,
    "--clad-block-font-body": t.fontBody,
    "--clad-grid": c.grid,
    colorScheme: isLight ? "light" : "dark",
  };
}

export function skinShellBackgroundStyle(
  tokens: SkinTokens,
): SkinShellBackgroundStyle {
  const { background: bg, colors: c, custom } = tokens;

  const base: SkinShellBackgroundStyle = {
    backgroundColor: c.canvas,
    backgroundImage: "none",
    backgroundSize: undefined,
    backgroundRepeat: undefined,
    backgroundPosition: undefined,
  };

  switch (bg.type) {
    case "grid": {
      const lineWidth = bg.gridLineWidth ?? 1;
      const gridColor = c.grid;
      return {
        ...base,
        backgroundImage: `linear-gradient(${gridColor} ${lineWidth}px, transparent ${lineWidth}px), linear-gradient(90deg, ${gridColor} ${lineWidth}px, transparent ${lineWidth}px)`,
        backgroundSize: `${bg.gridSize ?? 48}px ${bg.gridSize ?? 48}px`,
        backgroundRepeat: "repeat",
      };
    }
    case "gradient":
      return {
        ...base,
        backgroundImage: buildGradientCss(bg, c.canvas),
        backgroundRepeat: "no-repeat",
        backgroundSize: "cover",
      };
    case "pattern": {
      const patternSize = resolvedPatternSize(bg, custom?.patternSize);
      return {
        ...base,
        backgroundImage: bg.patternUrl ?? "none",
        backgroundRepeat: bg.patternRepeat ?? "repeat",
        ...(patternSize ? { backgroundSize: patternSize } : {}),
      };
    }
    case "noise": {
      const opacity = bg.noiseOpacity ?? 0.12;
      const frequency = bg.noiseFrequency ?? 0.85;
      const tile = bg.noiseSize ?? 256;
      return {
        ...base,
        backgroundImage: `url("${buildNoiseDataUri(opacity, frequency)}")`,
        backgroundSize: `${tile}px ${tile}px`,
        backgroundRepeat: "repeat",
      };
    }
    default:
      return base;
  }
}

export function skinShellStyle(
  tokens: SkinTokens,
): CSSProperties {
  return {
    ...tokensToCssVars(tokens),
    ...skinShellBackgroundStyle(tokens),
  } as CSSProperties;
}
