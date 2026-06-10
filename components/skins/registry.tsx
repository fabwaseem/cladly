import type { ComponentType } from "react";

import { BaseSkin } from "@/components/skins/base-skin";
import { DEFAULT_SKIN_ID } from "@/lib/skins/registry";
import type { SkinProps } from "@/lib/skins/types";

/**
 * Maps skinId → server component. Resolved server-side on the bio page so the
 * browser only ever receives the rendered skin.
 */
const skinComponents: Record<string, ComponentType<SkinProps>> = {
  [DEFAULT_SKIN_ID]: BaseSkin,
};

export function resolveSkinComponent(skinId: string): ComponentType<SkinProps> {
  return skinComponents[skinId] ?? skinComponents[DEFAULT_SKIN_ID];
}
