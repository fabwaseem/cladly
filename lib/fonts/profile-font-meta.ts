export const DEFAULT_PROFILE_FONT_ID = "syne" as const;

export const PROFILE_FONT_IDS = [
  "syne",
  "dm-sans",
  "inter",
  "poppins",
  "montserrat",
  "outfit",
  "space-grotesk",
  "sora",
  "manrope",
  "raleway",
  "nunito",
  "work-sans",
  "rubik",
  "ibm-plex-sans",
  "oswald",
  "playfair-display",
  "dm-serif-display",
  "lora",
  "merriweather",
  "libre-baskerville",
  "source-serif-4",
  "crimson-pro",
  "fraunces",
  "jetbrains-mono",
] as const;

export type ProfileFontId = (typeof PROFILE_FONT_IDS)[number];

export type ProfileFontCategory = "Sans" | "Serif" | "Display" | "Mono";

export type ProfileFontMeta = {
  id: ProfileFontId;
  name: string;
  category: ProfileFontCategory;
  /** CSS font-family stack for client previews */
  family: string;
  /** Google Fonts CSS2 query for dynamic loading in dashboard preview */
  googleQuery: string;
  sample: string;
};

export const PROFILE_FONTS_META: ProfileFontMeta[] = [
  { id: "syne", name: "Syne", category: "Display", family: "Syne, sans-serif", googleQuery: "Syne:wght@500;600;700;800", sample: "Aa" },
  { id: "dm-sans", name: "DM Sans", category: "Sans", family: "DM Sans, sans-serif", googleQuery: "DM+Sans:wght@400;500;600;700", sample: "Aa" },
  { id: "inter", name: "Inter", category: "Sans", family: "Inter, sans-serif", googleQuery: "Inter:wght@400;500;600;700", sample: "Aa" },
  { id: "poppins", name: "Poppins", category: "Sans", family: "Poppins, sans-serif", googleQuery: "Poppins:wght@400;500;600;700", sample: "Aa" },
  { id: "montserrat", name: "Montserrat", category: "Sans", family: "Montserrat, sans-serif", googleQuery: "Montserrat:wght@400;500;600;700", sample: "Aa" },
  { id: "outfit", name: "Outfit", category: "Sans", family: "Outfit, sans-serif", googleQuery: "Outfit:wght@400;500;600;700", sample: "Aa" },
  { id: "space-grotesk", name: "Space Grotesk", category: "Display", family: "Space Grotesk, sans-serif", googleQuery: "Space+Grotesk:wght@400;500;600;700", sample: "Aa" },
  { id: "sora", name: "Sora", category: "Sans", family: "Sora, sans-serif", googleQuery: "Sora:wght@400;500;600;700", sample: "Aa" },
  { id: "manrope", name: "Manrope", category: "Sans", family: "Manrope, sans-serif", googleQuery: "Manrope:wght@400;500;600;700", sample: "Aa" },
  { id: "raleway", name: "Raleway", category: "Sans", family: "Raleway, sans-serif", googleQuery: "Raleway:wght@400;500;600;700", sample: "Aa" },
  { id: "nunito", name: "Nunito", category: "Sans", family: "Nunito, sans-serif", googleQuery: "Nunito:wght@400;500;600;700", sample: "Aa" },
  { id: "work-sans", name: "Work Sans", category: "Sans", family: "Work Sans, sans-serif", googleQuery: "Work+Sans:wght@400;500;600;700", sample: "Aa" },
  { id: "rubik", name: "Rubik", category: "Sans", family: "Rubik, sans-serif", googleQuery: "Rubik:wght@400;500;600;700", sample: "Aa" },
  { id: "ibm-plex-sans", name: "IBM Plex Sans", category: "Sans", family: "IBM Plex Sans, sans-serif", googleQuery: "IBM+Plex+Sans:wght@400;500;600;700", sample: "Aa" },
  { id: "oswald", name: "Oswald", category: "Display", family: "Oswald, sans-serif", googleQuery: "Oswald:wght@400;500;600;700", sample: "Aa" },
  { id: "playfair-display", name: "Playfair Display", category: "Serif", family: "Playfair Display, serif", googleQuery: "Playfair+Display:wght@400;500;600;700", sample: "Aa" },
  { id: "dm-serif-display", name: "DM Serif Display", category: "Serif", family: "DM Serif Display, serif", googleQuery: "DM+Serif+Display:wght@400;500;600;700", sample: "Aa" },
  { id: "lora", name: "Lora", category: "Serif", family: "Lora, serif", googleQuery: "Lora:wght@400;500;600;700", sample: "Aa" },
  { id: "merriweather", name: "Merriweather", category: "Serif", family: "Merriweather, serif", googleQuery: "Merriweather:wght@400;500;600;700", sample: "Aa" },
  { id: "libre-baskerville", name: "Libre Baskerville", category: "Serif", family: "Libre Baskerville, serif", googleQuery: "Libre+Baskerville:wght@400;500;600;700", sample: "Aa" },
  { id: "source-serif-4", name: "Source Serif 4", category: "Serif", family: "Source Serif 4, serif", googleQuery: "Source+Serif+4:wght@400;500;600;700", sample: "Aa" },
  { id: "crimson-pro", name: "Crimson Pro", category: "Serif", family: "Crimson Pro, serif", googleQuery: "Crimson+Pro:wght@400;500;600;700", sample: "Aa" },
  { id: "fraunces", name: "Fraunces", category: "Serif", family: "Fraunces, serif", googleQuery: "Fraunces:wght@400;500;600;700", sample: "Aa" },
  { id: "jetbrains-mono", name: "JetBrains Mono", category: "Mono", family: "JetBrains Mono, monospace", googleQuery: "JetBrains+Mono:wght@400;500;600;700", sample: "Aa" },
];

const PROFILE_FONT_MAP = Object.fromEntries(
  PROFILE_FONTS_META.map((font) => [font.id, font]),
) as Record<ProfileFontId, ProfileFontMeta>;

export function getProfileFontMeta(
  fontId: string | null | undefined,
): ProfileFontMeta {
  if (fontId && fontId in PROFILE_FONT_MAP) {
    return PROFILE_FONT_MAP[fontId as ProfileFontId];
  }
  return PROFILE_FONT_MAP[DEFAULT_PROFILE_FONT_ID];
}

export function isValidProfileFontId(fontId: string): boolean {
  return fontId in PROFILE_FONT_MAP;
}

/** Preset accent swatches for the appearance settings picker. */
export const PROFILE_ACCENT_PRESETS = [
  "#5B4FE8",
  "#2563EB",
  "#0EA5E9",
  "#14B8A6",
  "#22C55E",
  "#A3E635",
  "#F59E0B",
  "#F97316",
  "#EF4444",
  "#EC4899",
  "#C084FC",
  "#1D1A16",
] as const;
