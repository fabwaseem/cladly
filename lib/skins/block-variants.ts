import type { BlockType } from "@/lib/blocks/types";
import { DEFAULT_SKIN_ID } from "@/lib/skins/registry";

/** Structural / presentation variant id per skin + block type. */
export type BlockVariant =
  | "default"
  | "terminal-row"
  | "menu-line"
  | "edge-bleed"
  | "pill-cta"
  | "ledger-line"
  | "exhibit"
  | "glass-inset"
  | "printf"
  | "set-row"
  | "lesson-line"
  | "spec-line"
  | "folio-line"
  | "thumbnail-inline"
  | "portfolio-index"
  | "stack-group";

const VARIANT_MAP: Partial<
  Record<string, Partial<Record<BlockType, BlockVariant>>>
> = {
  [DEFAULT_SKIN_ID]: {
    button: "pill-cta",
    buttonGroup: "stack-group",
  },
  "skin.terminal": {
    link: "terminal-row",
    button: "terminal-row",
    linkGroup: "terminal-row",
    buttonGroup: "terminal-row",
    social: "terminal-row",
    stats: "printf",
    image: "thumbnail-inline",
    gallery: "thumbnail-inline",
  },
  "skin.plate": {
    link: "menu-line",
    linkGroup: "menu-line",
    buttonGroup: "stack-group",
    button: "default",
  },
  "skin.lens": {
    image: "edge-bleed",
    gallery: "edge-bleed",
    video: "edge-bleed",
    social: "glass-inset",
    buttonGroup: "stack-group",
    linkGroup: "glass-inset",
    button: "default",
    link: "default",
  },
  "skin.encore": {
    link: "glass-inset",
    button: "glass-inset",
    linkGroup: "glass-inset",
    buttonGroup: "glass-inset",
    social: "glass-inset",
  },
  "skin.rounds": {
    button: "pill-cta",
    buttonGroup: "stack-group",
    link: "pill-cta",
  },
  "skin.ledger": {
    link: "ledger-line",
    linkGroup: "ledger-line",
    download: "ledger-line",
    product: "ledger-line",
    stats: "printf",
    buttonGroup: "stack-group",
    button: "default",
  },
  "skin.brief": {
    link: "exhibit",
    linkGroup: "exhibit",
    buttonGroup: "stack-group",
    download: "exhibit",
    button: "default",
  },
  "skin.form": {
    link: "set-row",
    linkGroup: "set-row",
    button: "pill-cta",
  },
  "skin.chalk": {
    link: "lesson-line",
    linkGroup: "lesson-line",
  },
  "skin.blueprint": {
    link: "spec-line",
    linkGroup: "spec-line",
    buttonGroup: "stack-group",
  },
  "skin.verse": {
    link: "folio-line",
    linkGroup: "folio-line",
  },
  "skin.atelier": {
    link: "portfolio-index",
    linkGroup: "portfolio-index",
    button: "pill-cta",
    buttonGroup: "stack-group",
  },
  "skin.stage": {
    link: "pill-cta",
    button: "pill-cta",
    buttonGroup: "stack-group",
    linkGroup: "glass-inset",
  },
};

export function getBlockVariant(
  skinId: string,
  blockType: BlockType,
): BlockVariant {
  return (
    VARIANT_MAP[skinId]?.[blockType] ??
    VARIANT_MAP[DEFAULT_SKIN_ID]?.[blockType] ??
    "default"
  );
}

export function blockVariantClass(variant: BlockVariant): string {
  if (variant === "default") return "";
  return `bio-block-variant-${variant}`;
}
