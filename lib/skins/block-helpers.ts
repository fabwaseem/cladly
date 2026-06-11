import type { BioBlock } from "@/lib/skins/types";
import type { ImageBlockConfig, SocialBlockConfig } from "@/lib/blocks/types";

export function findFirstImageBlock(
  blocks: BioBlock[],
): { block: BioBlock & { type: "image"; config: ImageBlockConfig }; index: number } | null {
  const index = blocks.findIndex((block) => block.type === "image");
  if (index < 0) return null;
  const block = blocks[index];
  if (block.type !== "image") return null;
  return { block: block as BioBlock & { type: "image"; config: ImageBlockConfig }, index };
}

export function findFirstSocialBlock(
  blocks: BioBlock[],
): { block: BioBlock & { type: "social"; config: SocialBlockConfig }; index: number } | null {
  const index = blocks.findIndex((block) => block.type === "social");
  if (index < 0) return null;
  const block = blocks[index];
  if (block.type !== "social") return null;
  return { block: block as BioBlock & { type: "social"; config: SocialBlockConfig }, index };
}

export function blocksWithoutIds(blocks: BioBlock[], ids: string[]): BioBlock[] {
  if (ids.length === 0) return blocks;
  const skip = new Set(ids);
  return blocks.filter((block) => !skip.has(block.id));
}
