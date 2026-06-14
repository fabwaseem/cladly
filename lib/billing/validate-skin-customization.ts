import "server-only";

import type { UserSkinCustomization } from "@/lib/skins/tokens";

import { checkFeatureAccess, getUserPlanTier } from "@/lib/billing/access";
import { isBillingEnabled } from "@/lib/billing/config";
import { UpgradeRequiredError } from "@/lib/billing/errors";
import { minimumTierForFeature, type FeatureKey } from "@/lib/billing/plans";

const CUSTOMIZATION_FEATURE_MAP: Partial<
  Record<keyof UserSkinCustomization, FeatureKey>
> = {
  colors: "colorEditing",
  typography: "fontEditing",
  layout: "layoutEditing",
  background: "backgroundType",
};

function customizationUsesFeature(
  customization: UserSkinCustomization,
  feature: FeatureKey,
): boolean {
  for (const [key, mappedFeature] of Object.entries(CUSTOMIZATION_FEATURE_MAP)) {
    if (mappedFeature !== feature) continue;
    const value = customization[key as keyof UserSkinCustomization];
    if (value !== undefined && value !== null) {
      if (typeof value === "object" && Object.keys(value as object).length === 0) {
        continue;
      }
      return true;
    }
  }
  return false;
}

export async function validateSkinCustomizationForTier(
  userId: string,
  customization: UserSkinCustomization,
): Promise<UpgradeRequiredError | null> {
  if (!isBillingEnabled()) {
    return null;
  }

  const tier = await getUserPlanTier(userId);
  const featuresToCheck = new Set(Object.values(CUSTOMIZATION_FEATURE_MAP));

  for (const feature of featuresToCheck) {
    if (!feature) continue;
    if (
      customizationUsesFeature(customization, feature) &&
      !checkFeatureAccess(tier, feature)
    ) {
      return new UpgradeRequiredError(feature, minimumTierForFeature(feature));
    }
  }

  return null;
}
