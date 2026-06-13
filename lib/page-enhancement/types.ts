import type { BlockType } from "@/lib/blocks/types";
import type { ResolvedCreateBlock } from "@/lib/validations/blocks";

export type PageEnhancementSuggestion = {
  bio: string | null;
  blocks: ResolvedCreateBlock[];
};

export type PageEnhancementPreviewBlock = {
  id: string;
  type: BlockType;
  config: ResolvedCreateBlock["config"];
  position: number;
  enabled: boolean;
};

export const AI_ENHANCE_BLOCK_TYPES = [
  "link",
  "button",
  "text",
  "divider",
  "banner",
  "quote",
  "newsletter",
  "contact",
  "linkGroup",
  "buttonGroup",
  "social",
  "faq",
  "stats",
] as const satisfies readonly BlockType[];

export type AiEnhanceBlockType = (typeof AI_ENHANCE_BLOCK_TYPES)[number];
