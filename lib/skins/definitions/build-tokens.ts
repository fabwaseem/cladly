import type {
  BlockShape,
  BlockSpacing,
  ContentWidth,
  HeaderLayout,
  MotionLevel,
  SkinBackgroundTokens,
  SkinColorTokens,
  SkinLayoutTokens,
  SkinTokens,
  SkinTypographyTokens,
} from "@/lib/skins/tokens";

export type BlockTokenSource = {
  surface: string;
  surface2: string;
  ink: string;
  inkMuted: string;
  border: string;
  borderStrong: string;
  shadow: string;
  fontDisplay: string;
  fontBody: string;
  radiusSm: string;
  radiusMd: string;
  radiusLg: string;
};

export type SkinShellConfig = {
  canvas: string;
  defaultAccent: string;
  accentFg?: string;
  inkSubtle?: string;
  overlay?: string;
  grid?: string;
  glow?: string;
  background: SkinBackgroundTokens;
  layout?: Partial<SkinLayoutTokens>;
  typography?: Partial<SkinTypographyTokens>;
  colorScheme?: "light" | "dark";
  custom?: Record<string, string>;
};

const DEFAULT_LAYOUT: SkinLayoutTokens = {
  avatarShape: "circle",
  avatarSize: "lg",
  blockShape: "rounded",
  blockSpacing: "normal",
  contentWidth: "md",
  headerLayout: "centered",
  motionLevel: "subtle",
};

const DEFAULT_TYPOGRAPHY: SkinTypographyTokens = {
  fontDisplay: "var(--font-syne)",
  fontBody: "var(--font-dm-sans)",
  fontMono: "var(--font-jetbrains-mono)",
  scaleBase: 1,
  weightDisplay: 700,
  weightBody: 400,
  trackingDisplay: "-0.02em",
  trackingLabel: "0.15em",
  lineHeightBody: 1.6,
};

function isLightCanvas(canvas: string): boolean {
  const hex = canvas.replace("#", "");
  if (hex.length < 6) return true;
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 160;
}

export function buildSkinTokens(
  id: string,
  blocks: BlockTokenSource,
  shell: SkinShellConfig,
): SkinTokens {
  const light = isLightCanvas(shell.canvas);
  const accent = shell.defaultAccent;

  const colors: SkinColorTokens = {
    canvas: shell.canvas,
    surface: blocks.surface,
    surfaceAlt: blocks.surface2,
    overlay:
      shell.overlay ?? (light ? "rgba(255,255,255,0.8)" : "rgba(0,0,0,0.8)"),
    ink: blocks.ink,
    inkMuted: blocks.inkMuted,
    inkSubtle: shell.inkSubtle ?? blocks.inkMuted,
    accent,
    accentFg: shell.accentFg ?? (light ? "#ffffff" : "#0a0a0a"),
    accentMuted: `color-mix(in srgb, ${accent} ${light ? "9" : "12"}%, transparent)`,
    border: blocks.border,
    borderFocus: `color-mix(in srgb, ${accent} 60%, transparent)`,
    grid: shell.grid ?? blocks.border,
    shadow: blocks.shadow,
    glow: shell.glow ?? `color-mix(in srgb, ${accent} 25%, transparent)`,
  };

  const typography: SkinTypographyTokens = {
    ...DEFAULT_TYPOGRAPHY,
    fontDisplay: blocks.fontDisplay,
    fontBody: blocks.fontBody,
    ...shell.typography,
  };

  const layout: SkinLayoutTokens = {
    ...DEFAULT_LAYOUT,
    ...shell.layout,
  };

  return {
    id,
    version: 1,
    colors,
    typography,
    layout,
    background: shell.background,
    custom: {
      radiusSm: blocks.radiusSm,
      radiusMd: blocks.radiusMd,
      radiusLg: blocks.radiusLg,
      borderStrong: blocks.borderStrong,
      colorScheme: shell.colorScheme ?? (light ? "light" : "dark"),
      ...shell.custom,
    },
  };
}

export function blockShapeFromVariant(variant: string | undefined): BlockShape {
  switch (variant) {
    case "pill-cta":
    case "glass-inset":
      return "pill";
    case "terminal-row":
    case "ledger-line":
    case "menu-line":
    case "spec-line":
    case "folio-line":
    case "lesson-line":
      return "underline";
    case "exhibit":
    case "edge-bleed":
      return "ghost";
    default:
      return "rounded";
  }
}

export function contentWidthFromShell(maxWidth: ContentWidth): ContentWidth {
  return maxWidth;
}

export function motionFromSkin(motion: MotionLevel): MotionLevel {
  return motion;
}

export function headerFromSkin(layout: HeaderLayout): HeaderLayout {
  return layout;
}

export function blockSpacingFromGap(gap: "sm" | "md" | "lg"): BlockSpacing {
  switch (gap) {
    case "sm":
      return "compact";
    case "lg":
      return "relaxed";
    default:
      return "normal";
  }
}
