import type { CSSProperties } from "react";

import { getSkinAccentVar } from "@/lib/skins/layouts";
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

const DARK: SkinBlockTokens = {
  surface: "rgba(255, 255, 255, 0.04)",
  surface2: "rgba(255, 255, 255, 0.07)",
  ink: "#ece8e2",
  inkMuted: "#9a948c",
  border: "rgba(255, 255, 255, 0.08)",
  borderStrong: "rgba(255, 255, 255, 0.14)",
  shadow: "rgba(0, 0, 0, 0.4)",
  accentSubtle: "color-mix(in srgb, var(--clad-accent) 12%, transparent)",
  success: "#4ade80",
  error: "#f87171",
  radiusSm: "6px",
  radiusMd: "10px",
  radiusLg: "14px",
  fontDisplay: "var(--font-syne)",
  fontBody: "var(--font-dm-sans)",
};

const LIGHT: SkinBlockTokens = {
  surface: "#fffcf8",
  surface2: "#f3ede4",
  ink: "#12100e",
  inkMuted: "#6b6560",
  border: "rgba(18, 16, 14, 0.1)",
  borderStrong: "rgba(18, 16, 14, 0.18)",
  shadow: "rgba(18, 16, 14, 0.08)",
  accentSubtle: "color-mix(in srgb, var(--clad-accent) 9%, transparent)",
  success: "#1a8f5b",
  error: "#c93434",
  radiusSm: "8px",
  radiusMd: "14px",
  radiusLg: "22px",
  fontDisplay: "var(--font-syne)",
  fontBody: "var(--font-dm-sans)",
};

const SKIN_BLOCK_TOKENS: Record<string, SkinBlockTokens> = {
  [DEFAULT_SKIN_ID]: LIGHT,

  "skin.terminal": {
    ...DARK,
    surface: "rgba(255, 255, 255, 0.03)",
    surface2: "rgba(255, 255, 255, 0.06)",
    ink: "#d9e4d9",
    inkMuted: "#7a8f7a",
    border: "rgba(255, 255, 255, 0.1)",
    borderStrong: "rgba(255, 255, 255, 0.16)",
    shadow: "rgba(0, 0, 0, 0.35)",
    radiusSm: "4px",
    radiusMd: "6px",
    radiusLg: "8px",
    fontDisplay: "var(--font-jetbrains-mono)",
    fontBody: "var(--font-jetbrains-mono)",
  },

  "skin.atelier": {
    ...LIGHT,
    surface: "#ffffff",
    surface2: "#f5f5f4",
    ink: "#1c1917",
    inkMuted: "#78716c",
    border: "#e7e5e4",
    borderStrong: "#d6d3d1",
    shadow: "rgba(28, 25, 22, 0.08)",
    radiusSm: "2px",
    radiusMd: "4px",
    radiusLg: "8px",
    fontDisplay: "var(--font-playfair)",
    fontBody: "var(--font-inter)",
  },

  "skin.encore": {
    ...DARK,
    surface: "rgba(255, 255, 255, 0.06)",
    surface2: "rgba(255, 255, 255, 0.1)",
    ink: "#f0ecf8",
    inkMuted: "#b3abc4",
    border: "rgba(255, 255, 255, 0.1)",
    borderStrong: "rgba(255, 255, 255, 0.16)",
    shadow: "rgba(0, 0, 0, 0.45)",
    radiusSm: "10px",
    radiusMd: "16px",
    radiusLg: "24px",
    fontDisplay: "var(--font-syne)",
    fontBody: "var(--font-dm-sans)",
  },

  "skin.rounds": {
    ...LIGHT,
    surface: "#ffffff",
    surface2: "#f0f7ff",
    ink: "#0f2942",
    inkMuted: "#5b7a99",
    border: "rgba(15, 41, 66, 0.1)",
    borderStrong: "rgba(15, 41, 66, 0.16)",
    shadow: "rgba(15, 41, 66, 0.08)",
    radiusSm: "12px",
    radiusMd: "18px",
    radiusLg: "28px",
    fontDisplay: "var(--font-syne)",
    fontBody: "var(--font-dm-sans)",
  },

  "skin.lens": {
    ...DARK,
    surface: "#101010",
    surface2: "#181818",
    ink: "#e8e4dc",
    inkMuted: "#a8a297",
    border: "rgba(255, 255, 255, 0.1)",
    borderStrong: "rgba(255, 255, 255, 0.14)",
    shadow: "rgba(0, 0, 0, 0.55)",
    radiusSm: "2px",
    radiusMd: "4px",
    radiusLg: "6px",
    fontDisplay: "var(--font-syne)",
    fontBody: "var(--font-dm-sans)",
  },

  "skin.plate": {
    ...LIGHT,
    surface: "#fffdf9",
    surface2: "#faf6f0",
    ink: "#2b2118",
    inkMuted: "#8d7b66",
    border: "rgba(43, 33, 24, 0.12)",
    borderStrong: "rgba(141, 123, 102, 0.35)",
    shadow: "rgba(43, 33, 24, 0.06)",
    radiusSm: "4px",
    radiusMd: "8px",
    radiusLg: "12px",
    fontDisplay: "Georgia, 'Times New Roman', serif",
    fontBody: "Georgia, 'Times New Roman', serif",
  },

  "skin.brief": {
    ...LIGHT,
    surface: "#fbfaf7",
    surface2: "#f3f1ec",
    ink: "#22272e",
    inkMuted: "#4d5564",
    border: "rgba(34, 39, 46, 0.1)",
    borderStrong: "rgba(34, 39, 46, 0.15)",
    shadow: "rgba(34, 39, 46, 0.08)",
    radiusSm: "2px",
    radiusMd: "4px",
    radiusLg: "6px",
    fontDisplay: "Georgia, 'Times New Roman', serif",
    fontBody: "var(--font-dm-sans)",
  },

  "skin.form": {
    ...DARK,
    surface: "rgba(255, 255, 255, 0.05)",
    surface2: "rgba(255, 255, 255, 0.08)",
    ink: "#f0fdf4",
    inkMuted: "#86efac",
    border: "rgba(255, 255, 255, 0.1)",
    borderStrong: "rgba(255, 255, 255, 0.14)",
    shadow: "rgba(0, 0, 0, 0.4)",
    radiusSm: "8px",
    radiusMd: "12px",
    radiusLg: "16px",
    fontDisplay: "var(--font-syne)",
    fontBody: "var(--font-dm-sans)",
  },

  "skin.chalk": {
    ...DARK,
    surface: "rgba(255, 255, 255, 0.03)",
    surface2: "rgba(255, 255, 255, 0.06)",
    ink: "#e2ebe0",
    inkMuted: "#a8b5a8",
    border: "rgba(255, 255, 255, 0.18)",
    borderStrong: "rgba(255, 255, 255, 0.28)",
    shadow: "rgba(0, 0, 0, 0.35)",
    radiusSm: "6px",
    radiusMd: "10px",
    radiusLg: "14px",
    fontDisplay: "var(--font-syne)",
    fontBody: "var(--font-dm-sans)",
  },

  "skin.stage": {
    ...DARK,
    surface: "rgba(255, 255, 255, 0.05)",
    surface2: "rgba(255, 255, 255, 0.08)",
    ink: "#ece6f4",
    inkMuted: "#b4aac6",
    border: "rgba(255, 255, 255, 0.08)",
    borderStrong: "rgba(255, 255, 255, 0.14)",
    shadow: "rgba(0, 0, 0, 0.5)",
    radiusSm: "8px",
    radiusMd: "14px",
    radiusLg: "20px",
    fontDisplay: "var(--font-syne)",
    fontBody: "var(--font-dm-sans)",
  },

  "skin.ledger": {
    ...LIGHT,
    surface: "#faf8f2",
    surface2: "#f3f0e8",
    ink: "#1f2a24",
    inkMuted: "#74806f",
    border: "rgba(31, 42, 36, 0.12)",
    borderStrong: "rgba(31, 42, 36, 0.2)",
    shadow: "rgba(31, 42, 36, 0.08)",
    radiusSm: "2px",
    radiusMd: "4px",
    radiusLg: "6px",
    fontDisplay: "var(--font-jetbrains-mono)",
    fontBody: "var(--font-jetbrains-mono)",
  },

  "skin.blueprint": {
    ...DARK,
    surface: "rgba(14, 49, 97, 0.85)",
    surface2: "rgba(219, 234, 254, 0.06)",
    ink: "#dbeafe",
    inkMuted: "#93b4d8",
    border: "rgba(219, 234, 254, 0.2)",
    borderStrong: "rgba(219, 234, 254, 0.35)",
    shadow: "rgba(4, 18, 42, 0.4)",
    radiusSm: "0px",
    radiusMd: "0px",
    radiusLg: "0px",
    fontDisplay: "var(--font-jetbrains-mono)",
    fontBody: "var(--font-jetbrains-mono)",
  },

  "skin.verse": {
    ...LIGHT,
    surface: "#faf6ee",
    surface2: "#f3ede3",
    ink: "#3d3428",
    inkMuted: "#998a72",
    border: "rgba(153, 138, 114, 0.25)",
    borderStrong: "rgba(153, 138, 114, 0.35)",
    shadow: "rgba(61, 52, 40, 0.1)",
    radiusSm: "4px",
    radiusMd: "8px",
    radiusLg: "12px",
    fontDisplay: "Georgia, 'Times New Roman', serif",
    fontBody: "Georgia, 'Times New Roman', serif",
  },
};

export function getSkinBlockTokens(skinId: string): SkinBlockTokens {
  return SKIN_BLOCK_TOKENS[skinId] ?? SKIN_BLOCK_TOKENS[DEFAULT_SKIN_ID];
}

/** Light shell tokens for skin.base — self-contained so app dark mode does not apply. */
export function baseSkinShellStyle(accentColor?: string | null): CSSProperties {
  const accent = accentColor ?? "#5b4fe8";

  return {
    "--clad-ink": LIGHT.ink,
    "--clad-ink-muted": LIGHT.inkMuted,
    "--clad-surface": LIGHT.surface,
    "--clad-surface-2": LIGHT.surface2,
    "--clad-canvas": "#e8e2d8",
    "--clad-border": LIGHT.border,
    "--clad-border-strong": LIGHT.borderStrong,
    "--clad-shadow-layer": LIGHT.shadow,
    "--clad-accent-subtle": `color-mix(in srgb, ${accent} 9%, transparent)`,
    "--clad-accent": accent,
    "--clad-accent-mid": `color-mix(in srgb, ${accent} 82%, white)`,
    "--clad-accent-hover": `color-mix(in srgb, ${accent} 90%, black)`,
    "--clad-accent-glow": `color-mix(in srgb, ${accent} 35%, transparent)`,
    "--clad-copper": "#c4864a",
    "--clad-copper-mid": "#d4a574",
    "--clad-copper-glow": "rgba(196, 134, 74, 0.25)",
    "--clad-grid": "rgba(18, 16, 14, 0.04)",
    colorScheme: "light",
  } as CSSProperties;
}

/** Full CSS custom-property map for .skin-blocks-root */
export function skinBlockTokenStyle(skinId: string): CSSProperties {
  const tokens = getSkinBlockTokens(skinId);
  const accentVar = getSkinAccentVar(skinId);

  return {
    "--clad-surface": tokens.surface,
    "--clad-surface-2": tokens.surface2,
    "--clad-ink": tokens.ink,
    "--clad-ink-muted": tokens.inkMuted,
    "--clad-border": tokens.border,
    "--clad-border-strong": tokens.borderStrong,
    "--clad-shadow-layer": tokens.shadow,
    "--clad-accent-subtle": tokens.accentSubtle,
    "--clad-success": tokens.success,
    "--clad-error": tokens.error,
    "--radius-clad-sm": tokens.radiusSm,
    "--radius-clad-md": tokens.radiusMd,
    "--radius-clad-lg": tokens.radiusLg,
    "--clad-block-font-display": tokens.fontDisplay,
    "--clad-block-font-body": tokens.fontBody,
    "--clad-accent": `var(${accentVar})`,
    "--clad-accent-mid": `color-mix(in srgb, var(${accentVar}) 82%, white)`,
    "--clad-accent-glow": `color-mix(in srgb, var(${accentVar}) 38%, transparent)`,
    "--clad-accent-hover": `color-mix(in srgb, var(${accentVar}) 90%, black)`,
  } as React.CSSProperties;
}
