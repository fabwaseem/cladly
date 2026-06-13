import {
  blockRoundnessPxFromVariant,
  blockSpacingPxFromGap,
  type SkinShellConfig,
} from "@/lib/skins/definitions/build-tokens";
import { DEFAULT_SKIN_ID } from "@/lib/skins/registry";
import { BLOCK_ROUNDNESS_DEFAULT } from "@/lib/skins/tokens";

export const SKIN_SHELL_CONFIGS: Record<string, SkinShellConfig> = {
  [DEFAULT_SKIN_ID]: {
    canvas: "#e8e2d8",
    defaultAccent: "#5b4fe8",
    grid: "rgba(18, 16, 14, 0.04)",
    background: { type: "grid", gridSize: 48 },
    colorScheme: "light",
    layout: {
      blockRoundness: BLOCK_ROUNDNESS_DEFAULT,
      blocksPanel: true,
      blocksPanelRoundness: 20,
      blocksPanelPadding: 16,
      contentWidth: "lg",
      headerLayout: "centered",
    },
    custom: {
      copper: "#c4864a",
      copperMid: "#d4a574",
      copperGlow: "rgba(196, 134, 74, 0.25)",
    },
  },

  "skin.terminal": {
    canvas: "#070a07",
    defaultAccent: "#4ade80",
    background: { type: "solid" },
    colorScheme: "dark",
    typography: {
      fontDisplay: "var(--font-jetbrains-mono)",
      fontBody: "var(--font-jetbrains-mono)",
      fontMono: "var(--font-jetbrains-mono)",
    },
    layout: {
      blockRoundness: blockRoundnessPxFromVariant("terminal-row"),
      blockSpacing: blockSpacingPxFromGap("sm"),
      contentWidth: "md",
      motionLevel: "subtle",
    },
  },

  "skin.atelier": {
    canvas: "#FAFAF9",
    defaultAccent: "#B45309",
    background: { type: "solid" },
    colorScheme: "light",
    typography: {
      fontDisplay: "var(--font-playfair)",
      fontBody: "var(--font-inter)",
    },
    layout: {
      headerLayout: "left",
      blockRoundness: BLOCK_ROUNDNESS_DEFAULT,
      blockSpacing: blockSpacingPxFromGap("lg"),
      contentWidth: "lg",
    },
  },

  "skin.encore": {
    canvas: "#0a0612",
    defaultAccent: "#c084fc",
    glow: "rgba(192, 132, 252, 0.35)",
    background: { type: "solid" },
    colorScheme: "dark",
    layout: {
      blockRoundness: blockRoundnessPxFromVariant("glass-inset"),
      avatarShape: "circle",
      motionLevel: "expressive",
      contentWidth: "md",
    },
  },

  "skin.rounds": {
    canvas: "#f4f7fb",
    defaultAccent: "#2563eb",
    background: {
      type: "pattern",
      patternUrl:
        "radial-gradient(circle at center, rgba(37,99,235,0.05) 0, rgba(37,99,235,0.05) 1.5px, transparent 1.5px)",
    },
    colorScheme: "light",
    layout: {
      blockRoundness: blockRoundnessPxFromVariant("pill-cta"),
      avatarShape: "rounded",
      contentWidth: "md",
    },
    custom: { patternSize: "28px 28px" },
  },

  "skin.lens": {
    canvas: "#080808",
    defaultAccent: "#f5c451",
    background: { type: "solid" },
    colorScheme: "dark",
    layout: {
      blockRoundness: blockRoundnessPxFromVariant("edge-bleed"),
      headerLayout: "centered",
      contentWidth: "md",
    },
  },

  "skin.plate": {
    canvas: "#1a1208",
    defaultAccent: "#c45c26",
    background: { type: "solid" },
    colorScheme: "light",
    layout: {
      blockRoundness: blockRoundnessPxFromVariant("menu-line"),
      contentWidth: "md",
    },
    custom: { boardSurface: "#faf3e8" },
  },

  "skin.brief": {
    canvas: "#c8ccd4",
    defaultAccent: "#1e3a5f",
    background: { type: "solid" },
    colorScheme: "light",
    layout: {
      blockRoundness: blockRoundnessPxFromVariant("exhibit"),
      contentWidth: "md",
    },
    custom: { documentSurface: "#fbfaf7" },
  },

  "skin.form": {
    canvas: "#0d0f0a",
    defaultAccent: "#a3e635",
    background: { type: "solid" },
    colorScheme: "dark",
    layout: {
      blockSpacing: blockSpacingPxFromGap("sm"),
      contentWidth: "md",
    },
  },

  "skin.chalk": {
    canvas: "#2a3b33",
    defaultAccent: "#fde68a",
    background: { type: "solid" },
    colorScheme: "dark",
    layout: { contentWidth: "md" },
    custom: { frameBorder: "#8a6240", frameSurface: "#243730" },
  },

  "skin.stage": {
    canvas: "#08060f",
    defaultAccent: "#e879f9",
    background: { type: "solid" },
    colorScheme: "dark",
    layout: {
      motionLevel: "expressive",
      contentWidth: "md",
    },
  },

  "skin.ledger": {
    canvas: "#eef0ea",
    defaultAccent: "#047857",
    background: { type: "solid" },
    colorScheme: "light",
    typography: {
      fontDisplay: "var(--font-jetbrains-mono)",
      fontBody: "var(--font-jetbrains-mono)",
      fontMono: "var(--font-jetbrains-mono)",
    },
    layout: {
      blockRoundness: blockRoundnessPxFromVariant("ledger-line"),
      blockSpacing: blockSpacingPxFromGap("sm"),
      contentWidth: "md",
    },
  },

  "skin.blueprint": {
    canvas: "#10366b",
    defaultAccent: "#7dd3fc",
    grid: "rgba(219, 234, 254, 0.12)",
    background: { type: "grid", gridSize: 24 },
    colorScheme: "dark",
    typography: {
      fontDisplay: "var(--font-jetbrains-mono)",
      fontBody: "var(--font-jetbrains-mono)",
      fontMono: "var(--font-jetbrains-mono)",
    },
    layout: {
      blockRoundness: 0,
      contentWidth: "md",
    },
  },

  "skin.verse": {
    canvas: "#efe8da",
    defaultAccent: "#9f1239",
    background: { type: "solid" },
    colorScheme: "light",
    typography: {
      fontDisplay: "Georgia, 'Times New Roman', serif",
      fontBody: "Georgia, 'Times New Roman', serif",
    },
    layout: {
      headerLayout: "split",
      contentWidth: "md",
    },
    custom: { pageSurface: "#faf5ea" },
  },
};
