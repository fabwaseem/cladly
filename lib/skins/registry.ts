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
  {
    id: "skin.terminal",
    name: "Terminal",
    profession: "Developers",
    tagline: "A phosphor CRT for people who live in the shell.",
    description:
      "Dark window chrome, scanlines, monospace everything. Your links rendered like an `ls` straight out of your home directory.",
    previewAccent: "from-emerald-500/30 to-zinc-900/60",
  },
  {
    id: "skin.atelier",
    name: "Atelier",
    profession: "Designers",
    tagline: "An editorial index with hairline rules and big type.",
    description:
      "Paper canvas, oversized display headings, and a numbered catalogue of links. Quiet, confident, gallery-grade.",
    previewAccent: "from-stone-300/60 to-amber-200/40",
  },
  {
    id: "skin.encore",
    name: "Encore",
    profession: "Musicians",
    tagline: "Stage lights, neon glow, glassy pill links.",
    description:
      "A deep dark stage with radial spotlights, a gradient-ring avatar, and frosted pill links that glow on hover.",
    previewAccent: "from-fuchsia-500/35 to-blue-600/30",
  },
];

export function getSkinMeta(skinId: string): SkinMeta {
  return SKINS.find((skin) => skin.id === skinId) ?? SKINS[0];
}

export function isValidSkinId(skinId: string): boolean {
  return SKINS.some((skin) => skin.id === skinId);
}
