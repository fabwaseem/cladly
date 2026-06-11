import "server-only";

import {
  DEFAULT_PROFILE_FONT_ID,
  type ProfileFontCategory,
  type ProfileFontId,
} from "@/lib/fonts/profile-font-meta";

export {
  DEFAULT_PROFILE_FONT_ID,
  PROFILE_FONT_IDS,
  PROFILE_ACCENT_PRESETS,
  type ProfileFontCategory,
  type ProfileFontId,
  isValidProfileFontId,
} from "@/lib/fonts/profile-font-meta";

import {
  Crimson_Pro,
  DM_Sans,
  DM_Serif_Display,
  Fraunces,
  IBM_Plex_Sans,
  Inter,
  JetBrains_Mono,
  Libre_Baskerville,
  Lora,
  Manrope,
  Merriweather,
  Montserrat,
  Nunito,
  Oswald,
  Outfit,
  Playfair_Display,
  Poppins,
  Raleway,
  Rubik,
  Sora,
  Source_Serif_4,
  Space_Grotesk,
  Syne,
  Work_Sans,
} from "next/font/google";

export type ProfileFontDefinition = {
  id: ProfileFontId;
  name: string;
  category: ProfileFontCategory;
  className: string;
  sample: string;
};

const syne = Syne({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});
const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
const sora = Sora({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
const raleway = Raleway({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
const workSans = Work_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
const rubik = Rubik({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
const oswald = Oswald({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
const dmSerifDisplay = DM_Serif_Display({
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});
const lora = Lora({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
const merriweather = Merriweather({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});
const libreBaskerville = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});
const sourceSerif4 = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
const crimsonPro = Crimson_Pro({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const PROFILE_FONTS: ProfileFontDefinition[] = [
  { id: "syne", name: "Syne", category: "Display", className: syne.className, sample: "Aa" },
  { id: "dm-sans", name: "DM Sans", category: "Sans", className: dmSans.className, sample: "Aa" },
  { id: "inter", name: "Inter", category: "Sans", className: inter.className, sample: "Aa" },
  { id: "poppins", name: "Poppins", category: "Sans", className: poppins.className, sample: "Aa" },
  { id: "montserrat", name: "Montserrat", category: "Sans", className: montserrat.className, sample: "Aa" },
  { id: "outfit", name: "Outfit", category: "Sans", className: outfit.className, sample: "Aa" },
  { id: "space-grotesk", name: "Space Grotesk", category: "Display", className: spaceGrotesk.className, sample: "Aa" },
  { id: "sora", name: "Sora", category: "Sans", className: sora.className, sample: "Aa" },
  { id: "manrope", name: "Manrope", category: "Sans", className: manrope.className, sample: "Aa" },
  { id: "raleway", name: "Raleway", category: "Sans", className: raleway.className, sample: "Aa" },
  { id: "nunito", name: "Nunito", category: "Sans", className: nunito.className, sample: "Aa" },
  { id: "work-sans", name: "Work Sans", category: "Sans", className: workSans.className, sample: "Aa" },
  { id: "rubik", name: "Rubik", category: "Sans", className: rubik.className, sample: "Aa" },
  { id: "ibm-plex-sans", name: "IBM Plex Sans", category: "Sans", className: ibmPlexSans.className, sample: "Aa" },
  { id: "oswald", name: "Oswald", category: "Display", className: oswald.className, sample: "Aa" },
  { id: "playfair-display", name: "Playfair Display", category: "Serif", className: playfairDisplay.className, sample: "Aa" },
  { id: "dm-serif-display", name: "DM Serif Display", category: "Serif", className: dmSerifDisplay.className, sample: "Aa" },
  { id: "lora", name: "Lora", category: "Serif", className: lora.className, sample: "Aa" },
  { id: "merriweather", name: "Merriweather", category: "Serif", className: merriweather.className, sample: "Aa" },
  { id: "libre-baskerville", name: "Libre Baskerville", category: "Serif", className: libreBaskerville.className, sample: "Aa" },
  { id: "source-serif-4", name: "Source Serif 4", category: "Serif", className: sourceSerif4.className, sample: "Aa" },
  { id: "crimson-pro", name: "Crimson Pro", category: "Serif", className: crimsonPro.className, sample: "Aa" },
  { id: "fraunces", name: "Fraunces", category: "Serif", className: fraunces.className, sample: "Aa" },
  { id: "jetbrains-mono", name: "JetBrains Mono", category: "Mono", className: jetbrainsMono.className, sample: "Aa" },
];

const PROFILE_FONT_MAP = Object.fromEntries(
  PROFILE_FONTS.map((font) => [font.id, font]),
) as Record<ProfileFontId, ProfileFontDefinition>;

export function getProfileFont(
  fontId: string | null | undefined,
): ProfileFontDefinition {
  if (fontId && fontId in PROFILE_FONT_MAP) {
    return PROFILE_FONT_MAP[fontId as ProfileFontId];
  }
  return PROFILE_FONT_MAP[DEFAULT_PROFILE_FONT_ID];
}
