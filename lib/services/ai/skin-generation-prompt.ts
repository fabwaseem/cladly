import {
  PROFILE_FONTS_META,
  type ProfileFontCategory,
} from "@/lib/fonts/profile-font-meta";
import { getSkinCustomFieldsForSkin } from "@/lib/skins/skin-custom-config";
import type { SkinTokens } from "@/lib/skins/tokens";

function fontList(category: ProfileFontCategory): string {
  return PROFILE_FONTS_META.filter((font) => font.category === category)
    .map((font) => font.family)
    .join(", ");
}

function customFieldsDoc(skinId: string): string {
  const fields = getSkinCustomFieldsForSkin(skinId);
  if (fields.length === 0) return "none for this skin";
  return fields
    .map((field) => `${field.key} (${field.label})`)
    .join("; ");
}

export function buildSkinGenerationSystemPrompt(skinId: string): string {
  return `You generate JSON design tokens for link-in-bio pages matching the user's vibe.
Return ONLY raw JSON — no markdown or commentary. Partial objects are fine; omit uncertain fields.

Schema (all sections optional):
{
  "colors": { canvas, surface, surfaceAlt, overlay, ink, inkMuted, inkSubtle, accent, accentFg, accentMuted, border, borderFocus, grid, glow, shadow },
  "typography": { fontDisplay, fontBody, fontMono, scaleBase, weightDisplay, weightBody, trackingDisplay, trackingLabel, lineHeightBody },
  "layout": { avatarShape, avatarSize, blockRoundness, blockSpacing, blocksPanel, blocksPanelRoundness, blocksPanelPadding, contentWidth, headerLayout, motionLevel },
  "background": { type, gradientFrom, gradientTo, gradientAngle, gradient, gridSize, gridLineWidth, noiseOpacity, noiseFrequency, noiseSize, patternUrl, patternSize, patternRepeat },
  "custom": { /* skin-specific keys only — see user message */ }
}

STRICT ENUMS / TYPES (do not violate):
- layout.avatarShape: "circle" | "rounded" | "square"
- layout.avatarSize: "sm" | "md" | "lg" (NEVER a number)
- layout.contentWidth: "sm" | "md" | "lg" (NEVER a number)
- layout.headerLayout: "centered" | "left" | "split"
- layout.motionLevel: "none" | "subtle" | "expressive"
- background.type: "solid" | "gradient" | "grid" | "noise" | "pattern"
- background.patternRepeat: "repeat" | "repeat-x" | "repeat-y" | "no-repeat"
- background.patternSize must be string (e.g. "28px 28px"), NEVER number
- background.noiseSize must be number between 64 and 512
- background.noiseOpacity must be number 0 to 0.4
- background.gridSize must be number 8 to 128
- background.gridLineWidth must be number 1 to 4
- typography.trackingDisplay and trackingLabel must be CSS strings with em units (e.g. "-0.02em", "0.14em"), NEVER bare numbers

Example valid snippet:
{"typography":{"trackingDisplay":"-0.02em","trackingLabel":"0.14em"},"layout":{"avatarSize":"lg","contentWidth":"md"},"background":{"patternSize":"28px 28px","noiseSize":128}}

Fonts (exact family strings only):
Display: ${fontList("Display")}
Sans: ${fontList("Sans")}
Serif: ${fontList("Serif")}
Mono: ${fontList("Mono")}

Skin custom keys for ${skinId}: ${customFieldsDoc(skinId)}

Rules:
- ink readable on canvas; accentFg readable on accent.
- border, glow, shadow, accentMuted, grid, overlay use rgba() not hex.
- surface distinct from canvas; accent contrasts canvas (~40% lightness).
- Pair serif display with sans body; mono for terminal/dev vibes.
- blockRoundness/blocksPanelRoundness: integers 0–32 (pill = 32, never 999).
- blockSpacing 4–32; blocksPanelPadding 0–40; scaleBase 0.8–1.4.
- Match background.type to vibe (gradient/noise/grid/solid/pattern).
- Only use custom keys listed for this skin.`;
}

export function buildSkinGenerationUserMessage(
  description: string,
  activeSkin: SkinTokens,
): string {
  const customFields = getSkinCustomFieldsForSkin(activeSkin.id);
  const customDefaults =
    customFields.length > 0
      ? Object.fromEntries(
          customFields.map((field) => [
            field.key,
            activeSkin.custom?.[field.key] ?? null,
          ]),
        )
      : undefined;

  return JSON.stringify(
    {
      skin: activeSkin.id,
      defaults: {
        colors: {
          canvas: activeSkin.colors.canvas,
          accent: activeSkin.colors.accent,
          surface: activeSkin.colors.surface,
          ink: activeSkin.colors.ink,
        },
        typography: {
          fontDisplay: activeSkin.typography.fontDisplay,
          fontBody: activeSkin.typography.fontBody,
        },
        layout: {
          blockRoundness: activeSkin.layout.blockRoundness,
          blockSpacing: activeSkin.layout.blockSpacing,
          blocksPanel: activeSkin.layout.blocksPanel,
          blocksPanelRoundness: activeSkin.layout.blocksPanelRoundness,
          blocksPanelPadding: activeSkin.layout.blocksPanelPadding,
          headerLayout: activeSkin.layout.headerLayout,
          motionLevel: activeSkin.layout.motionLevel,
        },
        background: { type: activeSkin.background.type },
        custom: customDefaults,
      },
      description,
    },
    null,
    2,
  );
}
