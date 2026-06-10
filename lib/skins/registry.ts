import type { SkinMeta } from "@/lib/skins/types";

export const DEFAULT_SKIN_ID = "skin.base";

/**
 * Skin metadata registry. To add a skin:
 * 1. Add its meta here.
 * 2. Add its server component in `components/skins/registry.tsx`.
 */
export const SKINS: SkinMeta[] = [
  {
    id: DEFAULT_SKIN_ID,
    name: "Base",
    profession: "Everyone",
    tagline: "The Cladly house look.",
    description:
      "Warm canvas, layered cards, and indigo accents — the same tailored look as the Cladly app.",
    previewAccent: "from-indigo-500/25 to-orange-300/20",
  },
];

export function getSkinMeta(skinId: string): SkinMeta {
  return SKINS.find((skin) => skin.id === skinId) ?? SKINS[0];
}

export function isValidSkinId(skinId: string): boolean {
  return SKINS.some((skin) => skin.id === skinId);
}
