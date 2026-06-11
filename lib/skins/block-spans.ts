import type { BlockType } from "@/lib/blocks/types";
import type { SkinLayoutMode } from "@/lib/skins/layouts";

export type BlockSpan = { col: 1 | 2 | 3; row: 1 | 2 };

const FULL_WIDTH: BlockType[] = [
  "gallery",
  "video",
  "map",
  "faq",
  "contact",
  "banner",
  "stats",
  "linkGroup",
  "buttonGroup",
  "social",
  "newsletter",
  "quote",
  "calendar",
  "music",
];

const TALL: BlockType[] = ["gallery", "map", "faq", "contact"];

const COMPACT: BlockType[] = ["link", "button", "divider", "text", "social"];

/** Assign grid column/row span for bento and multi-column layouts. */
export function getBlockSpan(
  type: BlockType,
  mode: SkinLayoutMode,
  index: number,
): BlockSpan {
  if (mode === "stack" || mode === "ledger-rows") {
    return { col: 1, row: 1 };
  }

  if (mode === "featured") {
    if (index === 0) return { col: 2, row: 1 };
    return COMPACT.includes(type) ? { col: 1, row: 1 } : { col: 2, row: 1 };
  }

  if (mode === "masonry") {
    return { col: 1, row: 1 };
  }

  if (mode === "grid-2" || mode === "split") {
    if (FULL_WIDTH.includes(type)) return { col: 2, row: 1 };
    if (mode === "split" && index % 3 === 2 && COMPACT.includes(type)) {
      return { col: 2, row: 1 };
    }
    return { col: 1, row: 1 };
  }

  if (mode === "grid-3") {
    if (TALL.includes(type)) return { col: 2, row: 2 };
    if (FULL_WIDTH.includes(type)) return { col: 2, row: 1 };
    return { col: 1, row: 1 };
  }

  // bento + bento-wide
  const maxCol = mode === "bento-wide" ? 3 : 2;

  if (TALL.includes(type)) {
    return { col: Math.min(2, maxCol) as 1 | 2 | 3, row: 2 };
  }

  if (FULL_WIDTH.includes(type)) {
    return { col: Math.min(2, maxCol) as 1 | 2 | 3, row: 1 };
  }

  // Rhythm: every 4th compact block spans full width for visual variety
  if (index > 0 && index % 4 === 3) {
    return { col: Math.min(2, maxCol) as 1 | 2 | 3, row: 1 };
  }

  return { col: 1, row: 1 };
}

export function spanToClass(span: BlockSpan, mode: SkinLayoutMode, index: number): string {
  const parts: string[] = [];

  if (mode === "featured" && index === 0) {
    parts.push("col-span-full", "skin-block-hero");
    return parts.join(" ");
  }

  if (mode === "masonry" || mode === "ledger-rows") {
    return "skin-block-cell";
  }

  if (span.col === 2) parts.push("col-span-2");
  if (span.col === 3) parts.push("col-span-3");
  if (span.row === 2) parts.push("row-span-2");

  return parts.join(" ");
}
