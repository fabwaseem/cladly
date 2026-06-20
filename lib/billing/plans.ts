import { meetsTier, type PlanTier } from "@/lib/billing/tiers";

export type FeatureKey =
  | "aiSkin"
  | "aiSeo"
  | "aiEnhance"
  | "hideBranding"
  | "newsletterBlock"
  | "contactBlock"
  | "audienceDashboard"
  | "audienceExport"
  | "analyticsAdvanced"
  | "analytics90Day"
  | "colorEditing"
  | "fontEditing"
  | "layoutEditing"
  | "backgroundType"
  | "customSkinPreset"
  | "saveMultiplePresets"
  | "allSkins"
  | "additionalPages"
  | "customDomain"
  | "teamMembers"
  | "apiAccess";

export type AiFeatureKey = "aiSkin" | "aiSeo" | "aiEnhance";

export type PaidPlanId = "pro" | "business";

export type BillingInterval = "monthly" | "yearly";

export type PlanMarketing = {
  id: PlanTier;
  name: string;
  price: string;
  priceYearly?: string;
  period: string;
  description: string;
  highlighted?: boolean;
  cta?: string;
};

/** Built-in skins available on the free plan. */
export const FREE_SKIN_IDS = [
  "skin.base",
  "skin.terminal",
  "skin.atelier",
  "skin.encore",
  "skin.rounds",
] as const;

export const AI_CREDIT_COSTS: Record<AiFeatureKey, number> = {
  aiSkin: 2,
  aiSeo: 1,
  aiEnhance: 3,
};

export const CLADLY_CREDITS: Record<PlanTier, number> = {
  free: 10,
  pro: 50,
  business: 200,
};

/** Extra Cladly credits when subscribed on a yearly billing cycle. */
export const CLADLY_CREDITS_YEARLY: Partial<Record<PlanTier, number>> = {
  pro: 100,
  business: 400,
};

export const AI_BURST_PER_HOUR = 10;

/** Max profiles (draft + live) on Studio. */
export const MAX_TOTAL_PAGES = 5;

export const PLAN_LIMITS = {
  free: {
    maxTotalPages: 1,
    maxPublishedPages: 1,
    maxCustomPresets: 0,
    maxAnalyticsDays: 7 as number | null,
  },
  pro: {
    maxTotalPages: 1,
    maxPublishedPages: 1,
    maxCustomPresets: 1,
    maxAnalyticsDays: 90 as number | null,
  },
  business: {
    maxTotalPages: 5,
    maxPublishedPages: 5,
    maxCustomPresets: null as number | null,
    maxAnalyticsDays: null as number | null,
  },
} as const;

const FEATURE_MIN_TIER: Record<FeatureKey, PlanTier> = {
  aiSkin: "pro",
  aiSeo: "free",
  aiEnhance: "free",
  hideBranding: "pro",
  newsletterBlock: "pro",
  contactBlock: "pro",
  audienceDashboard: "pro",
  audienceExport: "pro",
  analyticsAdvanced: "pro",
  analytics90Day: "pro",
  colorEditing: "pro",
  fontEditing: "pro",
  layoutEditing: "pro",
  backgroundType: "pro",
  customSkinPreset: "pro",
  saveMultiplePresets: "business",
  allSkins: "pro",
  additionalPages: "business",
  customDomain: "business",
  teamMembers: "business",
  apiAccess: "business",
};

export function minimumTierForFeature(feature: FeatureKey): PlanTier {
  return FEATURE_MIN_TIER[feature];
}

export function hasFeature(tier: PlanTier, feature: FeatureKey): boolean {
  return meetsTier(tier, FEATURE_MIN_TIER[feature]);
}

export function isSkinAllowedForTier(skinId: string, tier: PlanTier): boolean {
  if (skinId.startsWith("custom.")) {
    return hasFeature(tier, "customSkinPreset");
  }
  if (hasFeature(tier, "allSkins")) {
    return true;
  }
  return (FREE_SKIN_IDS as readonly string[]).includes(skinId);
}

export function maxAnalyticsDaysForTier(tier: PlanTier): number | null {
  return PLAN_LIMITS[tier].maxAnalyticsDays;
}

export function maxCustomPresetsForTier(tier: PlanTier): number | null {
  return PLAN_LIMITS[tier].maxCustomPresets;
}

export function maxTotalPagesForTier(tier: PlanTier): number {
  return PLAN_LIMITS[tier].maxTotalPages;
}

export function maxPublishedPagesForTier(tier: PlanTier): number {
  return PLAN_LIMITS[tier].maxPublishedPages;
}

/** @deprecated Use maxPublishedPagesForTier or maxTotalPagesForTier */
export function maxPagesForTier(tier: PlanTier): number {
  return maxPublishedPagesForTier(tier);
}

export function cladlyCreditsForTier(
  tier: PlanTier,
  interval: BillingInterval = "monthly",
): number {
  if (interval === "yearly") {
    const yearly = CLADLY_CREDITS_YEARLY[tier];
    if (yearly !== undefined) return yearly;
  }
  return CLADLY_CREDITS[tier];
}

/** @deprecated Use cladlyCreditsForTier */
export function aiSetupCreditsForTier(tier: PlanTier): number {
  return CLADLY_CREDITS[tier];
}

/** @deprecated Use cladlyCreditsForTier */
export function aiCreditsMonthlyForTier(tier: PlanTier): number {
  return CLADLY_CREDITS[tier];
}

export const MARKETING_PLANS: PlanMarketing[] = [
  {
    id: "free",
    name: "Launch",
    price: "$0",
    period: "forever",
    description: "Try the platform and go live.",
    cta: "Create your page",
  },
  {
    id: "pro",
    name: "Pro",
    price: "$7",
    priceYearly: "$67",
    period: "per month",
    description: "For anyone ready to grow their audience.",
    cta: "Get Pro",
    highlighted: true,
  },
  {
    id: "business",
    name: "Studio",
    price: "$19",
    priceYearly: "$182",
    period: "per month",
    description: "For agencies and multi-brand operators.",
    cta: "Get Studio",
  },
];

export function planDisplayName(tier: PlanTier): string {
  return MARKETING_PLANS.find((plan) => plan.id === tier)?.name ?? tier;
}
