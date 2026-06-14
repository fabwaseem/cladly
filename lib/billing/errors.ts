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

export class CreditsExhaustedError extends Error {
  readonly code = "credits_exhausted" as const;
  readonly remaining: number;
  readonly allowance: number;
  readonly periodEnd: Date;

  constructor(options: { remaining: number; allowance: number; periodEnd: Date }) {
    super("AI credit limit reached for this billing period");
    this.name = "CreditsExhaustedError";
    this.remaining = options.remaining;
    this.allowance = options.allowance;
    this.periodEnd = options.periodEnd;
  }
}
