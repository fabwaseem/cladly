import { z } from "zod";

const ColorSchema = z
  .string()
  .regex(/^(#[0-9a-fA-F]{3,8}|rgba?\(|hsl)/);

export const SkinColorTokensSchema = z
  .object({
    canvas: ColorSchema.optional(),
    surface: ColorSchema.optional(),
    surfaceAlt: ColorSchema.optional(),
    overlay: ColorSchema.optional(),
    ink: ColorSchema.optional(),
    inkMuted: ColorSchema.optional(),
    inkSubtle: ColorSchema.optional(),
    accent: ColorSchema.optional(),
    accentFg: ColorSchema.optional(),
    accentMuted: ColorSchema.optional(),
    border: ColorSchema.optional(),
    borderFocus: ColorSchema.optional(),
    grid: ColorSchema.optional(),
    shadow: ColorSchema.optional(),
    glow: ColorSchema.optional(),
  })
  .partial();

export const SkinTypographyTokensSchema = z
  .object({
    fontDisplay: z.string().optional(),
    fontBody: z.string().optional(),
    fontMono: z.string().optional(),
    scaleBase: z.number().min(0.8).max(1.4).optional(),
    weightDisplay: z.number().min(300).max(900).optional(),
    weightBody: z.number().min(300).max(600).optional(),
    trackingDisplay: z.string().optional(),
    trackingLabel: z.string().optional(),
    lineHeightBody: z.number().min(1.2).max(2).optional(),
  })
  .partial();

export const SkinLayoutTokensSchema = z
  .object({
    avatarShape: z.enum(["circle", "rounded", "square"]).optional(),
    avatarSize: z.enum(["sm", "md", "lg"]).optional(),
    blockRoundness: z.number().min(0).max(32).optional(),
    blockSpacing: z.number().min(4).max(32).optional(),
    blocksPanel: z.boolean().optional(),
    blocksPanelRoundness: z.number().min(0).max(32).optional(),
    blocksPanelPadding: z.number().min(0).max(40).optional(),
    contentWidth: z.enum(["sm", "md", "lg"]).optional(),
    headerLayout: z.enum(["centered", "left", "split"]).optional(),
    motionLevel: z.enum(["none", "subtle", "expressive"]).optional(),
  })
  .partial();

export const SkinBackgroundSchema = z
  .object({
    type: z
      .enum(["solid", "gradient", "grid", "noise", "pattern"])
      .optional(),
    gradient: z.string().optional(),
    gradientFrom: ColorSchema.optional(),
    gradientTo: ColorSchema.optional(),
    gradientAngle: z.number().min(0).max(360).optional(),
    patternUrl: z.string().optional(),
    patternSize: z.string().optional(),
    patternRepeat: z
      .enum(["repeat", "repeat-x", "repeat-y", "no-repeat"])
      .optional(),
    noiseOpacity: z.number().min(0).max(1).optional(),
    noiseFrequency: z.number().min(0.2).max(2).optional(),
    noiseSize: z.number().min(64).max(512).optional(),
    gridSize: z.number().min(8).max(128).optional(),
    gridLineWidth: z.number().min(1).max(4).optional(),
  })
  .partial();

export const SkinCustomSchema = z.record(z.string(), z.string()).optional();

export const SkinTokensPartialSchema = z.object({
  colors: SkinColorTokensSchema.optional(),
  typography: SkinTypographyTokensSchema.optional(),
  layout: SkinLayoutTokensSchema.optional(),
  background: SkinBackgroundSchema.optional(),
  custom: SkinCustomSchema,
});

export const SkinCustomizationSaveSchema = SkinTokensPartialSchema.extend({
  name: z.string().max(60).optional(),
  source: z.enum(["user", "ai_generated", "preset"]).optional(),
});
