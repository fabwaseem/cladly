import { DEFAULT_SKIN_ID } from "@/lib/skins/registry";

/** Published demo username for a live skin (see scripts/seed-skin-demos.ts). */
export function skinDemoUsername(skinId: string): string | null {
  if (skinId === DEFAULT_SKIN_ID) return "cladly";
  if (!skinId.startsWith("skin.")) return null;

  const username = skinId.slice("skin.".length);
  return username.length > 0 ? username : null;
}

export function skinDemoHref(skinId: string): string | null {
  const username = skinDemoUsername(skinId);
  return username ? `/${username}` : null;
}
