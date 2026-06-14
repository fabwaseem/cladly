export type { PlanTier } from "@/lib/billing/tiers";
export { meetsTier } from "@/lib/billing/tiers";

import { meetsTier, type PlanTier } from "@/lib/billing/tiers";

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
  aiGeneration: "free",
  saveMultiplePresets: "business",
};

export function canEditToken(
  tier: PlanTier,
  category: SkinTokenCategory,
): boolean {
  return meetsTier(tier, SKIN_ACCESS[category]);
}
