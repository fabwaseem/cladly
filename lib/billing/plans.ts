import { meetsTier, type PlanTier } from "@/lib/billing/tiers";

export type FeatureKey =
  | "aiSkin"
  | "aiSeo"
  | "aiEnhance"
  | "manualSeo"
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

export type PaidPlanId = "pro" | "business";

export type PlanMarketing = {
  id: PlanTier;
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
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

export const PLAN_LIMITS = {
  free: {
    maxPages: 1,
    maxCustomPresets: 0,
    maxAnalyticsDays: 7,
    maxMonthlyViews: 10_000,
  },
  pro: {
    maxPages: 1,
    maxCustomPresets: 1,
    maxAnalyticsDays: 90,
    maxMonthlyViews: 100_000,
  },
  business: {
    maxPages: 5,
    maxCustomPresets: null as number | null,
    maxAnalyticsDays: 90,
    maxMonthlyViews: null as number | null,
  },
} as const;

const FEATURE_MIN_TIER: Record<FeatureKey, PlanTier> = {
  aiSkin: "pro",
  aiSeo: "pro",
  aiEnhance: "pro",
  manualSeo: "pro",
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

export function maxAnalyticsDaysForTier(tier: PlanTier): number {
  return PLAN_LIMITS[tier].maxAnalyticsDays;
}

export function maxCustomPresetsForTier(tier: PlanTier): number | null {
  return PLAN_LIMITS[tier].maxCustomPresets;
}

export function maxPagesForTier(tier: PlanTier): number {
  return PLAN_LIMITS[tier].maxPages;
}

export function maxMonthlyViewsForTier(tier: PlanTier): number | null {
  return PLAN_LIMITS[tier].maxMonthlyViews;
}

export const MARKETING_PLANS: PlanMarketing[] = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Everything you need to launch your page.",
    cta: "Create your page",
    features: [
      "1 link-in-bio page",
      "Unlimited links",
      "5 starter skins",
      "7-day basic analytics",
      "Cladly badge on page",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: "$6",
    period: "per month",
    description: "For creators growing an audience.",
    cta: "Start Pro",
    highlighted: true,
    features: [
      "Everything in Free",
      "All skins + custom accents",
      "AI skin, SEO & page enhance",
      "Advanced analytics (30/90-day)",
      "Email collection & Audience",
      "Remove Cladly badge",
      "Priority support",
    ],
  },
  {
    id: "business",
    name: "Business",
    price: "$18",
    period: "per month",
    description: "For teams, agencies, and power users.",
    cta: "Get Business",
    features: [
      "Everything in Pro",
      "5 pages",
      "Unlimited custom skin presets",
      "Team members (coming soon)",
      "Custom domain (coming soon)",
      "API access (coming soon)",
    ],
  },
];

export function planDisplayName(tier: PlanTier): string {
  return MARKETING_PLANS.find((plan) => plan.id === tier)?.name ?? tier;
}

const AI_MARKETING_FEATURE_PATTERN = /\bAI\b/i;

export function planFeaturesForDisplay(
  features: readonly string[],
  aiEnabled: boolean,
): string[] {
  if (aiEnabled) return [...features];
  return features.filter((feature) => !AI_MARKETING_FEATURE_PATTERN.test(feature));
}

/** SEO field keys that require Pro when billing is enabled. */
export const PRO_SEO_FIELDS = [
  "seoTitle",
  "seoDescription",
  "seoKeywords",
  "seoCanonicalUrl",
  "seoRobotsNoIndex",
  "seoRobotsNoFollow",
  "ogTitle",
  "ogDescription",
  "ogImageUrl",
  "ogType",
  "ogLocale",
  "twitterCard",
  "twitterTitle",
  "twitterDescription",
  "twitterImageUrl",
  "twitterSite",
  "faviconUrl",
  "themeColor",
] as const;

export type ProSeoField = (typeof PRO_SEO_FIELDS)[number];

export function profileUpdateRequiresManualSeo(
  data: Record<string, unknown>,
): boolean {
  return PRO_SEO_FIELDS.some((key) => data[key] !== undefined);
}
