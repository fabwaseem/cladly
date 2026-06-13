import "server-only";

import type { UpdateProfileInput } from "@/lib/validations/profile";

import { UpgradeRequiredError } from "@/lib/billing/errors";
import type { FeatureKey } from "@/lib/billing/plans";
import {
  isSkinAllowedForTier,
  profileUpdateRequiresManualSeo,
} from "@/lib/billing/plans";
import { getUserPlanTier, checkFeatureAccess } from "@/lib/billing/access";
import type { PlanTier } from "@/lib/billing/tiers";
import { isBillingEnabled } from "@/lib/billing/config";

export async function validateProfileUpdateForTier(
  userId: string,
  data: UpdateProfileInput,
): Promise<UpgradeRequiredError | null> {
  if (!isBillingEnabled()) {
    return null;
  }

  const tier = await getUserPlanTier(userId);

  if (data.hideBranding === true && !checkFeatureAccess(tier, "hideBranding")) {
    return new UpgradeRequiredError("hideBranding", "pro");
  }

  if (
    profileUpdateRequiresManualSeo(data as Record<string, unknown>) &&
    !checkFeatureAccess(tier, "manualSeo")
  ) {
    return new UpgradeRequiredError("manualSeo", "pro");
  }

  if (data.skinId && !isSkinAllowedForTier(data.skinId, tier)) {
    return new UpgradeRequiredError("allSkins", "pro");
  }

  return null;
}

export function blockTypeFeature(blockType: string): FeatureKey | null {
  if (blockType === "newsletter") return "newsletterBlock";
  if (blockType === "contact") return "contactBlock";
  return null;
}

export async function validateBlockCreateForTier(
  userId: string,
  blockType: string,
): Promise<UpgradeRequiredError | null> {
  if (!isBillingEnabled()) {
    return null;
  }

  const feature = blockTypeFeature(blockType);
  if (!feature) {
    return null;
  }

  const tier = await getUserPlanTier(userId);
  if (!checkFeatureAccess(tier, feature)) {
    return new UpgradeRequiredError(feature, "pro");
  }

  return null;
}

export async function validateCustomSkinCreateForTier(
  userId: string,
  existingPresetCount: number,
  isSaveAsNew: boolean,
): Promise<UpgradeRequiredError | null> {
  if (!isBillingEnabled()) {
    return null;
  }

  const tier = await getUserPlanTier(userId);

  if (!checkFeatureAccess(tier, "customSkinPreset")) {
    return new UpgradeRequiredError("customSkinPreset", "pro");
  }

  const { maxCustomPresetsForTier } = await import("@/lib/billing/plans");
  const limit = maxCustomPresetsForTier(tier);

  if (limit !== null && isSaveAsNew && existingPresetCount >= limit) {
    if (tier === "pro") {
      return new UpgradeRequiredError("saveMultiplePresets", "business");
    }
    return new UpgradeRequiredError("customSkinPreset", "pro");
  }

  return null;
}
