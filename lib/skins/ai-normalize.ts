import {
  fontIdFromTypographyStack,
  typographyStackFromFontId,
} from "@/lib/skins/typography-fonts";
import type { UserSkinCustomization } from "@/lib/skins/tokens";

function normalizeFontStack(stack: string | undefined): string | undefined {
  if (!stack?.trim()) return undefined;
  const fontId = fontIdFromTypographyStack(stack);
  return typographyStackFromFontId(fontId);
}

/** Coerce AI output to valid font stacks and strip empty sections. */
export function normalizeAiSkinTokens(
  tokens: UserSkinCustomization,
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

  return result;
}
