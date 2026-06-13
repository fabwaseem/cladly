export interface SkinColorTokens {
  canvas: string;
  surface: string;
  surfaceAlt: string;
  overlay: string;
  ink: string;
  inkMuted: string;
  inkSubtle: string;
  accent: string;
  accentFg: string;
  accentMuted: string;
  border: string;
  borderFocus: string;
  grid: string;
  shadow: string;
  glow: string;
}

export interface SkinTypographyTokens {
  fontDisplay: string;
  fontBody: string;
  fontMono: string;
  scaleBase: number;
  weightDisplay: number;
  weightBody: number;
  trackingDisplay: string;
  trackingLabel: string;
  lineHeightBody: number;
}

export type AvatarShape = "circle" | "rounded" | "square";
export type AvatarSize = "sm" | "md" | "lg";
export const BLOCK_ROUNDNESS_MIN = 0;
export const BLOCK_ROUNDNESS_MAX = 32;
export const BLOCK_ROUNDNESS_DEFAULT = 12;

export function clampBlockRoundness(px: number): number {
  return Math.max(
    BLOCK_ROUNDNESS_MIN,
    Math.min(BLOCK_ROUNDNESS_MAX, Math.round(px)),
  );
}

export const BLOCK_SPACING_MIN = 4;
export const BLOCK_SPACING_MAX = 32;
export const BLOCK_SPACING_DEFAULT = 12;
/** Internal padding for link/button blocks — not controlled by block spacing. */
export const BLOCK_PADDING_DEFAULT = "14px 20px";

export const BLOCKS_PANEL_PADDING_MIN = 0;
export const BLOCKS_PANEL_PADDING_MAX = 40;
export const BLOCKS_PANEL_PADDING_DEFAULT = 16;
export const BLOCKS_PANEL_ROUNDNESS_DEFAULT = 20;

export function clampBlocksPanelPadding(px: number): number {
  return Math.max(
    BLOCKS_PANEL_PADDING_MIN,
    Math.min(BLOCKS_PANEL_PADDING_MAX, Math.round(px)),
  );
}

export function clampBlockSpacing(px: number): number {
  return Math.max(
    BLOCK_SPACING_MIN,
    Math.min(BLOCK_SPACING_MAX, Math.round(px)),
  );
}

export type ContentWidth = "sm" | "md" | "lg";
export type HeaderLayout = "centered" | "left" | "split";
export type MotionLevel = "none" | "subtle" | "expressive";

export interface SkinLayoutTokens {
  avatarShape: AvatarShape;
  avatarSize: AvatarSize;
  /** Block corner radius in px (0–32). */
  blockRoundness: number;
  /** Gap between blocks in px (4–32). */
  blockSpacing: number;
  /** When true, blocks are wrapped in a shared panel container. */
  blocksPanel: boolean;
  /** Shared panel corner radius in px (0–32). */
  blocksPanelRoundness: number;
  /** Shared panel inner padding in px (0–40). */
  blocksPanelPadding: number;
  contentWidth: ContentWidth;
  headerLayout: HeaderLayout;
  motionLevel: MotionLevel;
}

export type SkinBackgroundType =
  | "solid"
  | "gradient"
  | "grid"
  | "noise"
  | "pattern";

export type PatternRepeat = "repeat" | "repeat-x" | "repeat-y" | "no-repeat";

export interface SkinBackgroundTokens {
  type: SkinBackgroundType;
  /** Full CSS gradient — overrides gradientFrom/To/Angle when set */
  gradient?: string;
  gradientFrom?: string;
  gradientTo?: string;
  gradientAngle?: number;
  patternUrl?: string;
  patternSize?: string;
  patternRepeat?: PatternRepeat;
  noiseOpacity?: number;
  noiseFrequency?: number;
  noiseSize?: number;
  gridSize?: number;
  gridLineWidth?: number;
}

export interface SkinTokens {
  id: string;
  version: number;
  colors: SkinColorTokens;
  typography: SkinTypographyTokens;
  layout: SkinLayoutTokens;
  background: SkinBackgroundTokens;
  custom?: Record<string, string>;
}

export type UserSkinCustomization = {
  colors?: Partial<SkinColorTokens>;
  typography?: Partial<SkinTypographyTokens>;
  layout?: Partial<SkinLayoutTokens>;
  background?: Partial<SkinBackgroundTokens>;
  custom?: Record<string, string>;
};

export type SkinCustomizationDto = UserSkinCustomization & {
  id: string;
  baseSkinId: string;
  name: string;
  source?: "user" | "ai_generated" | "preset";
  previewAccent?: string | null;
};
