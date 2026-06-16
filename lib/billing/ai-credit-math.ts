import { aiCreditsMonthlyForTier } from "@/lib/billing/plans";
import type { PlanTier } from "@/lib/billing/tiers";

export function computeAllowance(tier: PlanTier, rolloverCredits: number): number {
  return aiCreditsMonthlyForTier(tier) + rolloverCredits;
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
  rolloverCredits = 0,
): number {
  return computeRemaining(computeAllowance(newTier, rolloverCredits), creditsUsed);
}
