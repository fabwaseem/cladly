import type { BlockType } from "@/lib/blocks/types";
import { getChoreographySpan } from "@/lib/skins/choreography";
import type { SkinLayoutMode } from "@/lib/skins/layouts";
import { getBlockZone, type BlockZone } from "@/lib/skins/zones";

export type BlockSpan = { col: 1 | 2 | 3; row: 1 | 2 };

const ALWAYS_FULL: BlockType[] = [
  "linkGroup",
  "buttonGroup",
  "gallery",
  "video",
  "map",
  "faq",
  "contact",
  "banner",
  "stats",
  "social",
  "newsletter",
  "quote",
  "calendar",
  "music",
  "product",
  "download",
];

const MEDIA: BlockType[] = ["image", "gallery", "video", "music", "map"];

const TALL: BlockType[] = ["gallery", "map", "faq", "contact"];

const COMPACT: BlockType[] = ["link", "button", "divider", "text", "social"];

function maxCols(mode: SkinLayoutMode): number {
  if (mode === "bento-wide" || mode === "grid-3") return 3;
  if (mode === "bento" || mode === "grid-2" || mode === "split" || mode === "featured") return 2;
  return 1;
}

function fullSpan(mode: SkinLayoutMode): 1 | 2 | 3 {
  return Math.min(3, maxCols(mode)) as 1 | 2 | 3;
}

function zoneAdjustsSpan(zone: BlockZone, mode: SkinLayoutMode, index: number): BlockSpan | null {
  if (zone === "hero" && (mode === "featured" || mode === "bento" || mode === "bento-wide")) {
    return { col: fullSpan(mode), row: 1 };
  }

  if (zone === "tail" && mode !== "stack" && mode !== "ledger-rows" && mode !== "masonry") {
    return { col: fullSpan(mode), row: 1 };
  }

  if (zone === "primary" && index > 0 && index % 4 === 3 && mode === "bento") {
    return { col: fullSpan(mode), row: 1 };
  }

  return null;
}

/** Assign grid column/row span — one editor block per cell. */
export function getBlockSpan(
  type: BlockType,
  mode: SkinLayoutMode,
  index: number,
  skinId: string,
): BlockSpan {
  if (mode === "stack" || mode === "ledger-rows") {
    return { col: 1, row: 1 };
  }

  if (mode === "masonry") {
    return { col: 1, row: 1 };
  }

  const zone = getBlockZone(skinId, index);
  const zoneOverride = zoneAdjustsSpan(zone, mode, index);
  if (zoneOverride) return zoneOverride;

  const choreography = getChoreographySpan(skinId, type, mode);
  if (choreography) return choreography;

  const full = fullSpan(mode);

  if (ALWAYS_FULL.includes(type)) {
    return { col: full, row: 1 };
  }

  if (mode === "featured") {
    if (index === 0) return { col: full, row: 1 };
    return COMPACT.includes(type) ? { col: 1, row: 1 } : { col: full, row: 1 };
  }

  if (TALL.includes(type)) {
    return { col: Math.min(2, full) as 1 | 2 | 3, row: 2 };
  }

  if (MEDIA.includes(type)) {
    return { col: full, row: 1 };
  }

  if (mode === "grid-2" || mode === "split") {
    return { col: 1, row: 1 };
  }

  if (mode === "grid-3") {
    return { col: 1, row: 1 };
  }

  // bento + bento-wide — compact blocks sit in one column
  return { col: 1, row: 1 };
}

export function spanToClass(
  span: BlockSpan,
  mode: SkinLayoutMode,
  index: number,
  skinId: string,
): string {
  const parts: string[] = [];

  const zone = getBlockZone(skinId, index);
  if (zone === "hero" && index === 0) {
    parts.push("col-span-full", "skin-block-hero");
  } else {
    if (span.col === 2) parts.push("col-span-2");
    if (span.col === 3) parts.push("col-span-3");
    if (span.row === 2) parts.push("row-span-2");
  }

  if (mode === "masonry" || mode === "ledger-rows") {
    return ["skin-block-cell", ...parts].filter(Boolean).join(" ");
  }

  return parts.join(" ");
}
