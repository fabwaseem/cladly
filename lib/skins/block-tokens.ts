import type { CSSProperties } from "react";

import { getSkinTokens } from "@/lib/skins/definitions";
import { resolveBaseSkinId } from "@/lib/skins/custom-skin-id";
import {
  blockShapeToRadius,
  resolveTokens,
  tokensToCladBridge,
} from "@/lib/skins/resolve-tokens";
import type { BlockShape, SkinTokens } from "@/lib/skins/tokens";
import type { BioProfile } from "@/lib/skins/types";
import { DEFAULT_SKIN_ID } from "@/lib/skins/registry";

/** Semantic block tokens — mapped to --clad-* inside .skin-blocks-root */
export type SkinBlockTokens = {
  surface: string;
  surface2: string;
  ink: string;
  inkMuted: string;
  border: string;
  borderStrong: string;
  shadow: string;
  accentSubtle: string;
  success: string;
  error: string;
  radiusSm: string;
  radiusMd: string;
  radiusLg: string;
  fontDisplay: string;
  fontBody: string;
};

function radiiFromBlockShape(shape: BlockShape): {
  sm: string;
  md: string;
  lg: string;
} {
  if (shape === "pill") {
    return { sm: "9999px", md: "9999px", lg: "9999px" };
  }
  if (shape === "square" || shape === "ghost" || shape === "underline") {
    return { sm: "0px", md: "0px", lg: "0px" };
  }
  return { sm: "8px", md: "12px", lg: "16px" };
}

export function skinTokensToBlockTokens(tokens: SkinTokens): SkinBlockTokens {
  const light = tokens.custom?.colorScheme === "light";
  const accentSubtle = tokens.colors.accentMuted;
  const radii = radiiFromBlockShape(tokens.layout.blockShape);

  return {
    surface: tokens.colors.surface,
    surface2: tokens.colors.surfaceAlt,
    ink: tokens.colors.ink,
    inkMuted: tokens.colors.inkMuted,
    border: tokens.colors.border,
    borderStrong: tokens.custom?.borderStrong ?? tokens.colors.border,
    shadow: tokens.colors.shadow,
    accentSubtle,
    success: light ? "#1a8f5b" : "#4ade80",
    error: light ? "#c93434" : "#f87171",
    radiusSm: radii.sm,
    radiusMd: radii.md,
    radiusLg: radii.lg,
    fontDisplay: tokens.typography.fontDisplay,
    fontBody: tokens.typography.fontBody,
  };
}

export function getSkinBlockTokens(skinId: string): SkinBlockTokens {
  return skinTokensToBlockTokens(getSkinTokens(skinId));
}

export function resolveSkinBlockTokens(profile: BioProfile): SkinBlockTokens {
  const baseSkinId = resolveBaseSkinId(
    profile.skinId,
    profile.skinCustomization,
  );
  const tokens = resolveTokens(
    getSkinTokens(baseSkinId),
    profile.skinCustomization ?? undefined,
  );
  return skinTokensToBlockTokens(tokens);
}

/** @deprecated Use skinShellStyle from resolve-tokens via SkinTokenShell */
export function baseSkinShellStyle(): CSSProperties {
  const tokens = resolveTokens(getSkinTokens(DEFAULT_SKIN_ID));
  return tokensToCladBridge(tokens) as CSSProperties;
}

/** Full CSS custom-property map for .skin-blocks-root */
export function skinBlockTokenStyle(
  skinId: string,
  profile?: BioProfile | null,
): CSSProperties {
  const baseSkinId = profile
    ? resolveBaseSkinId(profile.skinId, profile.skinCustomization)
    : skinId;
  const tokens = resolveTokens(
    getSkinTokens(baseSkinId),
    profile?.skinCustomization ?? undefined,
  );

  const blockTokens = skinTokensToBlockTokens(tokens);
  const bridge = tokensToCladBridge(tokens);

  return {
    ...bridge,
    "--skin-block-radius": blockShapeToRadius(tokens.layout.blockShape),
    "--radius-clad-sm": blockTokens.radiusSm,
    "--radius-clad-md": blockTokens.radiusMd,
    "--radius-clad-lg": blockTokens.radiusLg,
    "--clad-block-font-display": blockTokens.fontDisplay,
    "--clad-block-font-body": blockTokens.fontBody,
    "--clad-accent-subtle": blockTokens.accentSubtle,
    "--clad-success": blockTokens.success,
    "--clad-error": blockTokens.error,
    "--clad-border-strong": blockTokens.borderStrong,
  } as CSSProperties;
}
