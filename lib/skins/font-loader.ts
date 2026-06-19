import { getProfileFontMeta } from "@/lib/fonts/profile-font-meta";
import { fontIdFromTypographyStack } from "@/lib/skins/typography-fonts";

export function extractFontFamilyName(fontStack: string): string | null {
  const match = fontStack.match(/'([^']+)'|"([^"]+)"/);
  if (match) return match[1] ?? match[2] ?? null;
  const first = fontStack.split(",")[0]?.trim();
  return first && !first.startsWith("var(") ? first : null;
}

export function loadGoogleFont(fontStack: string) {
  if (typeof document === "undefined") return;

  const meta = getProfileFontMeta(fontIdFromTypographyStack(fontStack));
  const id = `gfont-${meta.id}`;
  if (document.getElementById(id)) return;

  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?family=${meta.googleQuery}&display=swap`;
  document.head.appendChild(link);
}

export function loadFontFromFontId(fontId: string | null | undefined) {
  const meta = getProfileFontMeta(fontId);
  loadGoogleFont(meta.family);
}
