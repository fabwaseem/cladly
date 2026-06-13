import type { FeatureKey } from "@/lib/billing/plans";

export const AI_FEATURE_KEYS = [
  "aiSkin",
  "aiSeo",
  "aiEnhance",
] as const satisfies readonly FeatureKey[];

export function isAiFeature(feature: FeatureKey): boolean {
  return (AI_FEATURE_KEYS as readonly string[]).includes(feature);
}
