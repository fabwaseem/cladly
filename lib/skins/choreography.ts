import type { BlockType } from "@/lib/blocks/types";
import { DEFAULT_SKIN_ID } from "@/lib/skins/registry";
import type { SkinLayoutMode } from "@/lib/skins/layouts";
import type { BlockSpan } from "@/lib/skins/block-spans";

function maxCols(mode: SkinLayoutMode): number {
  if (mode === "bento-wide" || mode === "grid-3") return 3;
  if (mode === "bento" || mode === "grid-2" || mode === "split" || mode === "featured") return 2;
  return 1;
}

function clampSpan(span: BlockSpan, mode: SkinLayoutMode): BlockSpan {
  const max = maxCols(mode);
  if (max === 1) return { col: 1, row: 1 };
  return {
    col: Math.min(span.col, max) as 1 | 2 | 3,
    row: span.row,
  };
}

/** Per-skin block-type layout roles (desktop grids). */
const SKIN_CHOREOGRAPHY: Record<string, Partial<Record<BlockType, BlockSpan>>> = {
  [DEFAULT_SKIN_ID]: {
    image: { col: 2, row: 1 },
    gallery: { col: 2, row: 2 },
    video: { col: 2, row: 1 },
    music: { col: 2, row: 1 },
    map: { col: 2, row: 2 },
    social: { col: 2, row: 1 },
    stats: { col: 2, row: 1 },
    link: { col: 1, row: 1 },
    button: { col: 1, row: 1 },
    linkGroup: { col: 2, row: 1 },
    buttonGroup: { col: 2, row: 1 },
    contact: { col: 2, row: 2 },
    newsletter: { col: 2, row: 1 },
  },
  "skin.lens": {
    image: { col: 2, row: 1 },
    gallery: { col: 2, row: 2 },
    video: { col: 2, row: 1 },
    social: { col: 2, row: 1 },
    link: { col: 1, row: 1 },
    button: { col: 1, row: 1 },
  },
  "skin.terminal": {
    image: { col: 1, row: 1 },
    gallery: { col: 1, row: 1 },
    video: { col: 1, row: 1 },
    link: { col: 1, row: 1 },
    button: { col: 1, row: 1 },
    linkGroup: { col: 1, row: 1 },
    buttonGroup: { col: 1, row: 1 },
    social: { col: 1, row: 1 },
    stats: { col: 1, row: 1 },
  },
  "skin.form": {
    link: { col: 1, row: 1 },
    button: { col: 1, row: 1 },
    text: { col: 1, row: 1 },
    image: { col: 2, row: 1 },
    video: { col: 2, row: 1 },
    contact: { col: 2, row: 2 },
    stats: { col: 2, row: 1 },
    linkGroup: { col: 2, row: 1 },
    buttonGroup: { col: 2, row: 1 },
  },
  "skin.chalk": {
    link: { col: 1, row: 1 },
    button: { col: 1, row: 1 },
    linkGroup: { col: 2, row: 1 },
    contact: { col: 2, row: 2 },
    gallery: { col: 2, row: 2 },
  },
  "skin.blueprint": {
    image: { col: 2, row: 1 },
    gallery: { col: 2, row: 2 },
    video: { col: 2, row: 1 },
    link: { col: 1, row: 1 },
    linkGroup: { col: 2, row: 1 },
    map: { col: 2, row: 2 },
  },
  "skin.plate": {
    link: { col: 2, row: 1 },
    linkGroup: { col: 2, row: 1 },
    image: { col: 2, row: 1 },
    gallery: { col: 2, row: 1 },
  },
  "skin.brief": {
    link: { col: 2, row: 1 },
    linkGroup: { col: 2, row: 1 },
    download: { col: 2, row: 1 },
  },
  "skin.verse": {
    link: { col: 2, row: 1 },
    button: { col: 2, row: 1 },
    text: { col: 2, row: 1 },
    quote: { col: 2, row: 1 },
    image: { col: 2, row: 1 },
  },
  "skin.rounds": {
    link: { col: 1, row: 1 },
    button: { col: 1, row: 1 },
    contact: { col: 2, row: 2 },
    calendar: { col: 2, row: 1 },
    stats: { col: 2, row: 1 },
  },
  "skin.stage": {
    banner: { col: 3, row: 1 },
    button: { col: 1, row: 1 },
    link: { col: 1, row: 1 },
    video: { col: 2, row: 1 },
  },
  "skin.encore": {
    music: { col: 2, row: 1 },
    video: { col: 2, row: 1 },
    link: { col: 1, row: 1 },
    button: { col: 1, row: 1 },
  },
  "skin.ledger": {
    link: { col: 1, row: 1 },
    product: { col: 1, row: 1 },
    download: { col: 1, row: 1 },
    stats: { col: 2, row: 1 },
  },
};

export function getChoreographySpan(
  skinId: string,
  type: BlockType,
  mode: SkinLayoutMode,
): BlockSpan | null {
  const rule = SKIN_CHOREOGRAPHY[skinId]?.[type] ?? SKIN_CHOREOGRAPHY[DEFAULT_SKIN_ID]?.[type];
  if (!rule) return null;
  return clampSpan(rule, mode);
}
