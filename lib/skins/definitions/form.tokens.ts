import { SKIN_BLOCK_SOURCES } from "@/lib/skins/definitions/block-sources";
import { buildSkinTokens } from "@/lib/skins/definitions/build-tokens";
import { SKIN_SHELL_CONFIGS } from "@/lib/skins/definitions/shell-configs";

export const formSkinTokens = buildSkinTokens(
  "skin.form",
  SKIN_BLOCK_SOURCES["skin.form"],
  SKIN_SHELL_CONFIGS["skin.form"],
);

