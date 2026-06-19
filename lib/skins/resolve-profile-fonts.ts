import { getProfileFontMeta } from "@/lib/fonts/profile-font-meta";
import { extractFontFamilyName } from "@/lib/skins/font-loader";
import { fontIdFromTypographyStack } from "@/lib/skins/typography-fonts";

/** Fonts already self-hosted via next/font on the bio page tree. */
const SELF_HOSTED_FONT_VARS = new Set([
  "var(--font-syne)",
  "var(--font-dm-sans)",
  "var(--font-jetbrains-mono)",
  "var(--font-playfair)",
  "var(--font-inter)",
]);

export type ResolvedProfileFont = {
  cssStack: string;
  googleStylesheetHref?: string;
};

function googleStylesheetHref(googleQuery: string): string {
  return `https://fonts.googleapis.com/css2?family=${googleQuery}&display=swap`;
}

/** Resolve a skin typography stack for public profile rendering. */
export function resolveProfileFontStack(stack?: string): ResolvedProfileFont | null {
  if (!stack?.trim()) return null;

  const trimmed = stack.trim();

  if (SELF_HOSTED_FONT_VARS.has(trimmed)) {
    return { cssStack: trimmed };
  }

  if (trimmed.startsWith("var(")) {
    const meta = getProfileFontMeta(fontIdFromTypographyStack(trimmed));
    return {
      cssStack: meta.family,
      googleStylesheetHref: googleStylesheetHref(meta.googleQuery),
    };
  }

  const extracted = extractFontFamilyName(trimmed);
  if (extracted) {
    const meta = getProfileFontMeta(fontIdFromTypographyStack(trimmed));
    if (meta.family.toLowerCase().startsWith(extracted.toLowerCase())) {
      return {
        cssStack: meta.family,
        googleStylesheetHref: googleStylesheetHref(meta.googleQuery),
      };
    }
  }

  return { cssStack: trimmed };
}

export function uniqueResolvedProfileFonts(
  stacks: Array<string | undefined>,
): ResolvedProfileFont[] {
  const seen = new Set<string>();
  const resolved: ResolvedProfileFont[] = [];

  for (const stack of stacks) {
    const font = resolveProfileFontStack(stack);
    if (!font) continue;

    const key = font.googleStylesheetHref ?? font.cssStack;
    if (seen.has(key)) continue;
    seen.add(key);
    resolved.push(font);
  }

  return resolved;
}
