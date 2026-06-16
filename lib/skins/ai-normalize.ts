import {
  fontIdFromTypographyStack,
  typographyStackFromFontId,
} from "@/lib/skins/typography-fonts";
import {
  filterSkinCustomOverrides,
} from "@/lib/skins/skin-custom-config";
import type { UserSkinCustomization } from "@/lib/skins/tokens";

import {
  clampBlockRoundness,
  clampBlockSpacing,
  clampBlocksPanelPadding,
} from "@/lib/skins/tokens";

type SizeToken = "sm" | "md" | "lg";

function clampNumber(value: unknown, clamp: (n: number) => number): number | undefined {
  if (typeof value !== "number" || Number.isNaN(value)) return undefined;
  return clamp(value);
}

function coerceTracking(value: unknown): string | undefined {
  if (typeof value === "number" && !Number.isNaN(value)) {
    return `${value}em`;
  }

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    if (trimmed.endsWith("em") || trimmed.endsWith("px") || trimmed === "0") {
      return trimmed;
    }
    const parsed = Number.parseFloat(trimmed);
    if (!Number.isNaN(parsed)) {
      return `${parsed}em`;
    }
    return trimmed;
  }

  return undefined;
}

function coerceAvatarSize(value: unknown): SizeToken | undefined {
  if (value === "sm" || value === "md" || value === "lg") return value;
  if (typeof value === "number" && !Number.isNaN(value)) {
    if (value <= 80) return "sm";
    if (value <= 100) return "md";
    return "lg";
  }
  return undefined;
}

function coerceContentWidth(value: unknown): SizeToken | undefined {
  if (value === "sm" || value === "md" || value === "lg") return value;
  if (typeof value === "number" && !Number.isNaN(value)) {
    if (value <= 496) return "sm";
    if (value <= 560) return "md";
    return "lg";
  }
  return undefined;
}

function coercePatternSize(value: unknown): string | undefined {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (typeof value === "number" && !Number.isNaN(value)) {
    return `${value}px ${value}px`;
  }
  return undefined;
}

/** Coerce common AI type mistakes before Zod validation. */
export function coerceAiSkinPayload(parsed: unknown): unknown {
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return parsed;
  }

  const root = parsed as Record<string, unknown>;
  const next: Record<string, unknown> = { ...root };

  if (next.layout && typeof next.layout === "object" && !Array.isArray(next.layout)) {
    const layout = { ...(next.layout as Record<string, unknown>) };
    const blockRoundness = clampNumber(layout.blockRoundness, clampBlockRoundness);
    const blockSpacing = clampNumber(layout.blockSpacing, clampBlockSpacing);
    const blocksPanelRoundness = clampNumber(
      layout.blocksPanelRoundness,
      clampBlockRoundness,
    );
    const blocksPanelPadding = clampNumber(
      layout.blocksPanelPadding,
      clampBlocksPanelPadding,
    );

    if (blockRoundness !== undefined) layout.blockRoundness = blockRoundness;
    if (blockSpacing !== undefined) layout.blockSpacing = blockSpacing;
    if (blocksPanelRoundness !== undefined) {
      layout.blocksPanelRoundness = blocksPanelRoundness;
    }
    if (blocksPanelPadding !== undefined) {
      layout.blocksPanelPadding = blocksPanelPadding;
    }

    const avatarSize = coerceAvatarSize(layout.avatarSize);
    if (avatarSize) layout.avatarSize = avatarSize;
    else delete layout.avatarSize;

    const contentWidth = coerceContentWidth(layout.contentWidth);
    if (contentWidth) layout.contentWidth = contentWidth;
    else delete layout.contentWidth;

    next.layout = layout;
  }

  if (
    next.typography &&
    typeof next.typography === "object" &&
    !Array.isArray(next.typography)
  ) {
    const typography = { ...(next.typography as Record<string, unknown>) };
    if (typeof typography.scaleBase === "number") {
      typography.scaleBase = Math.max(0.8, Math.min(1.4, typography.scaleBase));
    }

    const trackingDisplay = coerceTracking(typography.trackingDisplay);
    if (trackingDisplay) typography.trackingDisplay = trackingDisplay;
    else delete typography.trackingDisplay;

    const trackingLabel = coerceTracking(typography.trackingLabel);
    if (trackingLabel) typography.trackingLabel = trackingLabel;
    else delete typography.trackingLabel;

    next.typography = typography;
  }

  if (
    next.background &&
    typeof next.background === "object" &&
    !Array.isArray(next.background)
  ) {
    const background = { ...(next.background as Record<string, unknown>) };

    if (typeof background.noiseSize === "number") {
      background.noiseSize = Math.max(64, Math.min(512, background.noiseSize));
    }

    if (typeof background.noiseOpacity === "number") {
      background.noiseOpacity = Math.max(0, Math.min(1, background.noiseOpacity));
    }

    if (typeof background.gridSize === "number") {
      background.gridSize = Math.max(8, Math.min(128, background.gridSize));
    }

    if (typeof background.gridLineWidth === "number") {
      background.gridLineWidth = Math.max(1, Math.min(4, background.gridLineWidth));
    }

    const patternSize = coercePatternSize(background.patternSize);
    if (patternSize) background.patternSize = patternSize;
    else delete background.patternSize;

    next.background = background;
  }

  return next;
}

function normalizeFontStack(stack: string | undefined): string | undefined {
  if (!stack?.trim()) return undefined;
  const fontId = fontIdFromTypographyStack(stack);
  return typographyStackFromFontId(fontId);
}

/** Coerce AI output to valid font stacks and strip empty sections. */
export function normalizeAiSkinTokens(
  tokens: UserSkinCustomization,
  baseSkinId?: string,
): UserSkinCustomization {
  const result: UserSkinCustomization = {};

  if (tokens.colors && Object.keys(tokens.colors).length > 0) {
    result.colors = tokens.colors;
  }

  if (tokens.typography) {
    const typography = { ...tokens.typography };
    if (typography.fontDisplay) {
      typography.fontDisplay = normalizeFontStack(typography.fontDisplay)!;
    }
    if (typography.fontBody) {
      typography.fontBody = normalizeFontStack(typography.fontBody)!;
    }
    if (typography.fontMono) {
      typography.fontMono = normalizeFontStack(typography.fontMono)!;
    }
    if (Object.keys(typography).length > 0) {
      result.typography = typography;
    }
  }

  if (tokens.layout && Object.keys(tokens.layout).length > 0) {
    result.layout = tokens.layout;
  }

  if (tokens.background && Object.keys(tokens.background).length > 0) {
    result.background = tokens.background;
  }

  if (tokens.custom && Object.keys(tokens.custom).length > 0) {
    const custom = baseSkinId
      ? filterSkinCustomOverrides(baseSkinId, tokens.custom)
      : tokens.custom;
    if (custom && Object.keys(custom).length > 0) {
      result.custom = custom;
    }
  }

  return result;
}
