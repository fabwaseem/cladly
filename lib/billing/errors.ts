import type { FeatureKey } from "@/lib/billing/plans";
import type { PlanTier } from "@/lib/billing/tiers";

export class UpgradeRequiredError extends Error {
  readonly code = "upgrade_required" as const;
  readonly feature: FeatureKey;
  readonly minimumTier: PlanTier;

  constructor(feature: FeatureKey, minimumTier: PlanTier) {
    super(`Feature "${feature}" requires ${minimumTier} plan`);
    this.name = "UpgradeRequiredError";
    this.feature = feature;
    this.minimumTier = minimumTier;
  }
}
