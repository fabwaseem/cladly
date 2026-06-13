import { SKIN_BLOCK_SOURCES } from "@/lib/skins/definitions/block-sources";
import { buildSkinTokens } from "@/lib/skins/definitions/build-tokens";
import { SKIN_SHELL_CONFIGS } from "@/lib/skins/definitions/shell-configs";

export const blueprintSkinTokens = buildSkinTokens(
  "skin.blueprint",
  SKIN_BLOCK_SOURCES["skin.blueprint"],
  SKIN_SHELL_CONFIGS["skin.blueprint"],
);

