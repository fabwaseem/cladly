import type { BioBlock } from "@/lib/skins/types";

export function findFirstImageBlockUrl(blocks: BioBlock[]): string | null {
  for (const block of blocks) {
    if (block.type === "image" && block.config.url.trim()) {
      return block.config.url;
    }
  }
  return null;
}
