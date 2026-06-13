export type PlanTier = "free" | "pro" | "business";

export type SkinTokenCategory =
  | "colorEditing"
  | "fontEditing"
  | "layoutEditing"
  | "backgroundType"
  | "aiGeneration"
  | "saveMultiplePresets";

export const SKIN_ACCESS: Record<SkinTokenCategory, PlanTier> = {
  colorEditing: "pro",
  fontEditing: "pro",
  layoutEditing: "pro",
  backgroundType: "pro",
  aiGeneration: "pro",
  saveMultiplePresets: "business",
};

const TIER_RANK: Record<PlanTier, number> = {
  free: 0,
  pro: 1,
  business: 2,
};

/** Stub until billing is wired — always returns free for now. */
export async function getUserPlanTier(_userId: string): Promise<PlanTier> {
  return "business";
}

export function canEditToken(
  tier: PlanTier,
  category: SkinTokenCategory,
): boolean {
  return TIER_RANK[tier] >= TIER_RANK[SKIN_ACCESS[category]];
}
