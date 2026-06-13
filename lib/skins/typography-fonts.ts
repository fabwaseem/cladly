import { extractFontFamilyName } from "@/lib/skins/font-loader";
import {
  DEFAULT_PROFILE_FONT_ID,
  getProfileFontMeta,
  PROFILE_FONTS_META,
  type ProfileFontId,
} from "@/lib/fonts/profile-font-meta";

const TYPOGRAPHY_CSS_VAR_TO_FONT_ID: Record<string, ProfileFontId> = {
  "var(--font-playfair)": "playfair-display",
  ...Object.fromEntries(
    PROFILE_FONTS_META.map((font) => [`var(--font-${font.id})`, font.id]),
  ),
};

export const TYPOGRAPHY_FONT_ROLES = [
  { key: "fontDisplay", label: "Heading" },
  { key: "fontBody", label: "Body" },
  { key: "fontMono", label: "Mono" },
] as const;

export type TypographyFontRole =
  (typeof TYPOGRAPHY_FONT_ROLES)[number]["key"];

export function typographyStackFromFontId(fontId: ProfileFontId): string {
  return getProfileFontMeta(fontId).family;
}

export function fontIdFromTypographyStack(stack: string): ProfileFontId {
  const trimmed = stack.trim();
  const fromVar = TYPOGRAPHY_CSS_VAR_TO_FONT_ID[trimmed];
  if (fromVar) return fromVar;

  const extracted = extractFontFamilyName(trimmed)?.toLowerCase();
  if (extracted) {
    const match = PROFILE_FONTS_META.find(
      (font) =>
        font.name.toLowerCase() === extracted ||
        font.family.toLowerCase().startsWith(extracted),
    );
    if (match) return match.id;
  }

  const normalized = trimmed.replace(/['"]/g, "").toLowerCase();
  const familyMatch = PROFILE_FONTS_META.find((font) =>
    font.family.toLowerCase().startsWith(normalized.split(",")[0]?.trim() ?? ""),
  );
  if (familyMatch) return familyMatch.id;

  return DEFAULT_PROFILE_FONT_ID;
}

export function resolvedTypographyFontId(
  stack: string,
  draftStack?: string,
): ProfileFontId {
  return fontIdFromTypographyStack(draftStack ?? stack);
}
