import { cladlyCreditsForTier } from "@/lib/billing/plans";
import type { BillingInterval } from "@/lib/billing/plans";
import type { PlanTier } from "@/lib/billing/tiers";

export function computeAllowance(
  tier: PlanTier,
  purchasedCredits: number,
  interval: BillingInterval = "monthly",
): number {
  return cladlyCreditsForTier(tier, interval) + purchasedCredits;
}

export function computeRemaining(allowance: number, creditsUsed: number): number {
  return Math.max(0, allowance - creditsUsed);
}

export function canAffordCredits(
  allowance: number,
  creditsUsed: number,
  cost: number,
): boolean {
  return computeRemaining(allowance, creditsUsed) >= cost;
}

/** After plan change, remaining credits without resetting usage. */
export function remainingAfterPlanChange(
  newTier: PlanTier,
  creditsUsed: number,
  purchasedCredits = 0,
  interval: BillingInterval = "monthly",
): number {
  return computeRemaining(
    computeAllowance(newTier, purchasedCredits, interval),
    creditsUsed,
  );
}
