import { SKIN_BLOCK_SOURCES } from "@/lib/skins/definitions/block-sources";
import { buildSkinTokens } from "@/lib/skins/definitions/build-tokens";
import { SKIN_SHELL_CONFIGS } from "@/lib/skins/definitions/shell-configs";

export const chalkSkinTokens = buildSkinTokens(
  "skin.chalk",
  SKIN_BLOCK_SOURCES["skin.chalk"],
  SKIN_SHELL_CONFIGS["skin.chalk"],
);

