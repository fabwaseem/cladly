import type { ComponentType } from "react";

import { AtelierSkin } from "@/components/skins/atelier-skin";
import { BaseSkin } from "@/components/skins/base-skin";
import { BlueprintSkin } from "@/components/skins/blueprint-skin";
import { BriefSkin } from "@/components/skins/brief-skin";
import { ChalkSkin } from "@/components/skins/chalk-skin";
import { EncoreSkin } from "@/components/skins/encore-skin";
import { FormSkin } from "@/components/skins/form-skin";
import { LedgerSkin } from "@/components/skins/ledger-skin";
import { LensSkin } from "@/components/skins/lens-skin";
import { PlateSkin } from "@/components/skins/plate-skin";
import { RoundsSkin } from "@/components/skins/rounds-skin";
import { StageSkin } from "@/components/skins/stage-skin";
import { TerminalSkin } from "@/components/skins/terminal-skin";
import { VerseSkin } from "@/components/skins/verse-skin";
import { DEFAULT_SKIN_ID, isValidSkinId } from "@/lib/skins/registry";
import { isCustomSkinId } from "@/lib/skins/custom-skin-id";
import type { SkinProps } from "@/lib/skins/types";

/**
 * Maps skinId → server component. Resolved server-side on the bio page so the
 * browser only ever receives the rendered skin.
 */
const skinComponents: Record<string, ComponentType<SkinProps>> = {
  [DEFAULT_SKIN_ID]: BaseSkin,
  "skin.terminal": TerminalSkin,
  "skin.atelier": AtelierSkin,
  "skin.encore": EncoreSkin,
  "skin.rounds": RoundsSkin,
  "skin.lens": LensSkin,
  "skin.plate": PlateSkin,
  "skin.brief": BriefSkin,
  "skin.form": FormSkin,
  "skin.chalk": ChalkSkin,
  "skin.stage": StageSkin,
  "skin.ledger": LedgerSkin,
  "skin.blueprint": BlueprintSkin,
  "skin.verse": VerseSkin,
};

export function resolveSkinComponent(
  skinId: string,
  baseSkinId?: string,
): ComponentType<SkinProps> {
  const componentId =
    baseSkinId ??
    (isCustomSkinId(skinId) ? DEFAULT_SKIN_ID : skinId);

  return (
    skinComponents[isValidSkinId(componentId) ? componentId : DEFAULT_SKIN_ID] ??
    skinComponents[DEFAULT_SKIN_ID]
  );
}
