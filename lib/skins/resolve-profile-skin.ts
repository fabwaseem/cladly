import type { SkinTokens, UserSkinCustomization } from "@/lib/skins/tokens";
import { resolveApplicableCustomization, resolveBaseSkinId } from "@/lib/skins/custom-skin-id";
import { getSkinTokens } from "@/lib/skins/definitions";
import { resolveTokens } from "@/lib/skins/resolve-tokens";
import type { SkinCustomizationDto } from "@/lib/skins/tokens";

export type ResolvedProfileSkin = {
  skinId: string;
  baseSkinId: string;
  customization: SkinCustomizationDto | null;
  tokens: SkinTokens;
};

export function resolveProfileSkin(
  skinId: string,
  customization?: UserSkinCustomization | SkinCustomizationDto | null,
  fallbackBaseSkinId?: string,
): ResolvedProfileSkin {
  const dto =
    customization && "id" in customization
      ? (customization as SkinCustomizationDto)
      : null;
  const baseSkinId =
    dto?.baseSkinId ??
    fallbackBaseSkinId ??
    resolveBaseSkinId(skinId, dto);
  const defaults = getSkinTokens(baseSkinId);
  const activeCustomization = resolveApplicableCustomization(
    skinId,
    customization,
  );
  const tokens = resolveTokens(defaults, activeCustomization ?? undefined);

  return {
    skinId,
    baseSkinId,
    customization: dto,
    tokens,
  };
}

export function draftCustomizationFromProfile(
  profile: {
    skinId: string;
    skinCustomization: SkinCustomizationDto | null;
  },
): UserSkinCustomization {
  if (profile.skinCustomization) {
    const { colors, typography, layout, background, custom } =
      profile.skinCustomization;
    return { colors, typography, layout, background, custom };
  }

  return {};
}

export function baseSkinIdForEditing(
  profile: {
    skinId: string;
    skinCustomization: SkinCustomizationDto | null;
  },
): string {
  return resolveBaseSkinId(profile.skinId, profile.skinCustomization);
}
