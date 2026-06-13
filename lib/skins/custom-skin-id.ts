import { DEFAULT_SKIN_ID, isValidSkinId } from "@/lib/skins/registry";
import type { SkinCustomizationDto, UserSkinCustomization } from "@/lib/skins/tokens";

export const CUSTOM_SKIN_PREFIX = "custom.";

export function isCustomSkinId(skinId: string): boolean {
  return skinId.startsWith(CUSTOM_SKIN_PREFIX);
}

export function toCustomSkinId(customizationId: string): string {
  return `${CUSTOM_SKIN_PREFIX}${customizationId}`;
}

export function parseCustomSkinId(skinId: string): string | null {
  if (!isCustomSkinId(skinId)) return null;
  const id = skinId.slice(CUSTOM_SKIN_PREFIX.length);
  return id.length > 0 ? id : null;
}

export function resolveBaseSkinId(
  skinId: string,
  customization?: SkinCustomizationDto | UserSkinCustomization | null,
  fallbackBaseSkinId?: string,
): string {
  if (
    customization &&
    "baseSkinId" in customization &&
    customization.baseSkinId
  ) {
    return customization.baseSkinId;
  }
  if (fallbackBaseSkinId) return fallbackBaseSkinId;
  if (isCustomSkinId(skinId)) return DEFAULT_SKIN_ID;
  return isValidSkinId(skinId) ? skinId : DEFAULT_SKIN_ID;
}

/** Only merge saved custom tokens for custom skins, or live editor drafts. */
export function resolveApplicableCustomization<
  T extends SkinCustomizationDto | UserSkinCustomization,
>(skinId: string, customization?: T | null): T | null {
  if (!customization) return null;
  if (isCustomSkinId(skinId)) return customization;
  if ("id" in customization && customization.id === "draft") {
    return customization;
  }
  return null;
}
