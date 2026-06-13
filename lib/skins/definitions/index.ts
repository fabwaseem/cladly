import { atelierSkinTokens } from "@/lib/skins/definitions/atelier.tokens";
import { baseSkinTokens } from "@/lib/skins/definitions/base.tokens";
import { blueprintSkinTokens } from "@/lib/skins/definitions/blueprint.tokens";
import { briefSkinTokens } from "@/lib/skins/definitions/brief.tokens";
import { chalkSkinTokens } from "@/lib/skins/definitions/chalk.tokens";
import { encoreSkinTokens } from "@/lib/skins/definitions/encore.tokens";
import { formSkinTokens } from "@/lib/skins/definitions/form.tokens";
import { ledgerSkinTokens } from "@/lib/skins/definitions/ledger.tokens";
import { lensSkinTokens } from "@/lib/skins/definitions/lens.tokens";
import { plateSkinTokens } from "@/lib/skins/definitions/plate.tokens";
import { roundsSkinTokens } from "@/lib/skins/definitions/rounds.tokens";
import { stageSkinTokens } from "@/lib/skins/definitions/stage.tokens";
import { terminalSkinTokens } from "@/lib/skins/definitions/terminal.tokens";
import { verseSkinTokens } from "@/lib/skins/definitions/verse.tokens";
import { DEFAULT_SKIN_ID, SKINS } from "@/lib/skins/registry";
import type { SkinTokens } from "@/lib/skins/tokens";

export const SKIN_TOKEN_REGISTRY: Record<string, SkinTokens> = {
  [DEFAULT_SKIN_ID]: baseSkinTokens,
  "skin.terminal": terminalSkinTokens,
  "skin.atelier": atelierSkinTokens,
  "skin.encore": encoreSkinTokens,
  "skin.rounds": roundsSkinTokens,
  "skin.lens": lensSkinTokens,
  "skin.plate": plateSkinTokens,
  "skin.brief": briefSkinTokens,
  "skin.form": formSkinTokens,
  "skin.chalk": chalkSkinTokens,
  "skin.stage": stageSkinTokens,
  "skin.ledger": ledgerSkinTokens,
  "skin.blueprint": blueprintSkinTokens,
  "skin.verse": verseSkinTokens,
};

export {
  atelierSkinTokens,
  baseSkinTokens,
  blueprintSkinTokens,
  briefSkinTokens,
  chalkSkinTokens,
  encoreSkinTokens,
  formSkinTokens,
  ledgerSkinTokens,
  lensSkinTokens,
  plateSkinTokens,
  roundsSkinTokens,
  stageSkinTokens,
  terminalSkinTokens,
  verseSkinTokens,
};

export function getSkinTokens(skinId: string): SkinTokens {
  return SKIN_TOKEN_REGISTRY[skinId] ?? SKIN_TOKEN_REGISTRY[DEFAULT_SKIN_ID];
}

export function assertSkinTokenCoverage(): void {
  const liveSkins = SKINS.filter((skin) => !skin.comingSoon);
  const missing = liveSkins
    .map((skin) => skin.id)
    .filter((id) => !(id in SKIN_TOKEN_REGISTRY));

  if (missing.length > 0) {
    throw new Error(
      `Missing SkinTokens definitions for: ${missing.join(", ")}`,
    );
  }
}

assertSkinTokenCoverage();
