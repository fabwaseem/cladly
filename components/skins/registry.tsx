import type { ComponentType } from "react";

import { AtelierSkin } from "@/components/skins/atelier-skin";
import { BaseSkin } from "@/components/skins/base-skin";
import { EncoreSkin } from "@/components/skins/encore-skin";
import { TerminalSkin } from "@/components/skins/terminal-skin";
import { DEFAULT_SKIN_ID } from "@/lib/skins/registry";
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
};

export function resolveSkinComponent(skinId: string): ComponentType<SkinProps> {
  return skinComponents[skinId] ?? skinComponents[DEFAULT_SKIN_ID];
}
