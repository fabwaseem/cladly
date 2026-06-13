import type {
  PatternRepeat,
  SkinBackgroundTokens,
  SkinBackgroundType,
} from "@/lib/skins/tokens";

export type BackgroundOption = {
  value: SkinBackgroundType;
  label: string;
  description?: string;
};

export const BACKGROUND_TYPE_OPTIONS: BackgroundOption[] = [
  { value: "solid", label: "Solid", description: "Flat canvas color" },
  { value: "gradient", label: "Gradient", description: "Two-color blend" },
  { value: "grid", label: "Grid", description: "Line grid overlay" },
  { value: "noise", label: "Noise", description: "Film grain texture" },
  { value: "pattern", label: "Pattern", description: "Image or CSS pattern" },
];

export const PATTERN_REPEAT_OPTIONS: { value: PatternRepeat; label: string }[] =
  [
    { value: "repeat", label: "Repeat" },
    { value: "repeat-x", label: "Repeat X" },
    { value: "repeat-y", label: "Repeat Y" },
    { value: "no-repeat", label: "No repeat" },
  ];

export function buildGradientCss(
  bg: SkinBackgroundTokens,
  canvasFallback: string,
): string {
  if (bg.gradient?.trim()) {
    return bg.gradient.trim();
  }

  const from = bg.gradientFrom ?? canvasFallback;
  const to = bg.gradientTo ?? canvasFallback;
  const angle = bg.gradientAngle ?? 180;
  return `linear-gradient(${angle}deg, ${from}, ${to})`;
}

export function parseGradientDefaults(
  gradient: string | undefined,
  canvas: string,
): Pick<SkinBackgroundTokens, "gradientFrom" | "gradientTo" | "gradientAngle"> {
  if (!gradient?.trim()) {
    return {
      gradientFrom: canvas,
      gradientTo: canvas,
      gradientAngle: 180,
    };
  }

  const match = gradient.match(
    /linear-gradient\(\s*(\d+(?:\.\d+)?)deg\s*,\s*([^,]+)\s*,\s*([^)]+)\)/i,
  );
  if (match) {
    return {
      gradientAngle: Number(match[1]),
      gradientFrom: match[2].trim(),
      gradientTo: match[3].trim(),
    };
  }

  return {
    gradientFrom: canvas,
    gradientTo: canvas,
    gradientAngle: 180,
  };
}

export function buildNoiseDataUri(
  opacity: number,
  baseFrequency: number,
): string {
  const svg = `<svg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${baseFrequency}' numOctaves='4' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='${opacity}'/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function resolvedPatternSize(
  bg: SkinBackgroundTokens,
  customPatternSize?: string,
): string | undefined {
  return bg.patternSize ?? customPatternSize;
}
