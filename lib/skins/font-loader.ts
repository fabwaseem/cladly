import { getProfileFontMeta } from "@/lib/fonts/profile-font-meta";

export function extractFontFamilyName(fontStack: string): string | null {
  const match = fontStack.match(/'([^']+)'|"([^"]+)"/);
  if (match) return match[1] ?? match[2] ?? null;
  const first = fontStack.split(",")[0]?.trim();
  return first && !first.startsWith("var(") ? first : null;
}

export function loadGoogleFont(fontStack: string) {
  if (typeof document === "undefined") return;

  const family = extractFontFamilyName(fontStack);
  if (!family) return;

  const meta = Object.values(
    Object.fromEntries(
      [
        "Inter",
        "Sora",
        "Space Grotesk",
        "DM Serif Display",
        "Playfair Display",
        "JetBrains Mono",
        "Syne",
        "DM Sans",
      ].map((name) => [name.toLowerCase(), name]),
    ),
  );

  const known = meta.find((m) => m.toLowerCase() === family.toLowerCase());
  const queryFamily = known ?? family;
  const id = `gfont-${queryFamily.replace(/\s/g, "-").toLowerCase()}`;
  if (document.getElementById(id)) return;

  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(queryFamily)}:wght@300;400;500;600;700;800&display=swap`;
  document.head.appendChild(link);
}

export function loadFontFromFontId(fontId: string | null | undefined) {
  const meta = getProfileFontMeta(fontId);
  loadGoogleFont(meta.family);
}
