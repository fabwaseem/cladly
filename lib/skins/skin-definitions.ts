import { getSkinCustomizerConfig } from "@/lib/skins/customizer-config";
import {
  getSkinTokens,
  SKIN_TOKEN_REGISTRY,
} from "@/lib/skins/definitions";
import { SKINS } from "@/lib/skins/registry";
import type { SkinMeta } from "@/lib/skins/types";
import type { SkinCustomizerConfig } from "@/lib/skins/customizer-config";
import type { SkinTokens } from "@/lib/skins/tokens";

export type SkinDefinition = {
  meta: SkinMeta;
  tokens: SkinTokens;
  customizer: SkinCustomizerConfig;
};

export const SKIN_DEFINITIONS: SkinDefinition[] = SKINS.filter(
  (skin) => !skin.comingSoon,
).map((meta) => ({
  meta,
  tokens: getSkinTokens(meta.id),
  customizer: getSkinCustomizerConfig(meta.id),
}));

export function getSkinDefinition(skinId: string): SkinDefinition | undefined {
  return SKIN_DEFINITIONS.find((def) => def.meta.id === skinId);
}

export { SKIN_TOKEN_REGISTRY };
