import { getBlockZone } from "@/lib/skins/zones";

/** Stack layout — optional hero styling for the first block in a hero zone. */
export function blockCellClass(index: number, skinId: string): string {
  const zone = getBlockZone(skinId, index);
  if (zone === "hero" && index === 0) {
    return "skin-block-hero";
  }
  return "";
}
