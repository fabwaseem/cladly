export type PlanTier = "free" | "pro" | "business";

export const PLAN_TIERS: PlanTier[] = ["free", "pro", "business"];

export const TIER_RANK: Record<PlanTier, number> = {
  free: 0,
  pro: 1,
  business: 2,
};

export function meetsTier(current: PlanTier, required: PlanTier): boolean {
  return TIER_RANK[current] >= TIER_RANK[required];
}

export function planTierFromString(value: string | null | undefined): PlanTier | null {
  if (value === "free" || value === "pro" || value === "business") {
    return value;
  }
  return null;
}
