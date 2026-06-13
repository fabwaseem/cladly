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

function clampNumber(value: unknown, clamp: (n: number) => number): number | undefined {
  if (typeof value !== "number" || Number.isNaN(value)) return undefined;
  return clamp(value);
}

/** Coerce out-of-range AI layout numbers before Zod validation. */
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
    next.typography = typography;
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
