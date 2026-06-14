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

export const AI_CREDIT_COSTS: Record<AiFeatureKey, number> = {
  aiSkin: 2,
  aiSeo: 1,
  aiEnhance: 3,
};

export const AI_CREDITS_MONTHLY: Record<PlanTier, number> = {
  free: 5,
  pro: 75,
  business: 300,
};

export const AI_BURST_PER_HOUR = 10;
export const AI_STUDIO_ROLLOVER_MAX = 50;

/** Max profiles (draft + live) any account can create. */
export const MAX_TOTAL_PAGES = 5;

export const PLAN_LIMITS = {
  free: {
    maxPublishedPages: 1,
    maxCustomPresets: 0,
    maxAnalyticsDays: 7 as number | null,
  },
  pro: {
    maxPublishedPages: 1,
    maxCustomPresets: 1,
    maxAnalyticsDays: 90 as number | null,
  },
  business: {
    maxPublishedPages: 5,
    maxCustomPresets: null as number | null,
    maxAnalyticsDays: null as number | null,
  },
} as const;

const FEATURE_MIN_TIER: Record<FeatureKey, PlanTier> = {
  aiSkin: "free",
  aiSeo: "free",
  aiEnhance: "free",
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

export function maxAnalyticsDaysForTier(tier: PlanTier): number | null {
  return PLAN_LIMITS[tier].maxAnalyticsDays;
}

export function maxCustomPresetsForTier(tier: PlanTier): number | null {
  return PLAN_LIMITS[tier].maxCustomPresets;
}

export function maxTotalPagesForTier(_tier: PlanTier): number {
  return MAX_TOTAL_PAGES;
}

export function maxPublishedPagesForTier(tier: PlanTier): number {
  return PLAN_LIMITS[tier].maxPublishedPages;
}

/** @deprecated Use maxPublishedPagesForTier or maxTotalPagesForTier */
export function maxPagesForTier(tier: PlanTier): number {
  return maxPublishedPagesForTier(tier);
}

export function aiCreditsMonthlyForTier(tier: PlanTier): number {
  return AI_CREDITS_MONTHLY[tier];
}

export const MARKETING_PLANS: PlanMarketing[] = [
  {
    id: "free",
    name: "Launch",
    price: "$0",
    period: "forever",
    description: "Everything you need to go live.",
    cta: "Create your page",
    features: [
      "Up to 5 pages (1 live)",
      "Unlimited links",
      "5 starter skins",
      "5 AI credits / month",
      "7-day basic analytics",
      "Cladly badge on page",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: "$9",
    priceYearly: "$86",
    period: "per month",
    description: "For creators growing an audience.",
    cta: "Start Pro",
    highlighted: true,
    features: [
      "Everything in Launch",
      "All skins + custom accents",
      "75 AI credits / month",
      "90-day analytics + referrers & peak hours",
      "Email collection & Audience",
      "Remove Cladly badge",
      "Priority support",
    ],
  },
  {
    id: "business",
    name: "Studio",
    price: "$24",
    priceYearly: "$230",
    period: "per month",
    description: "For agencies and multi-brand operators.",
    cta: "Get Studio",
    features: [
      "Everything in Pro",
      "5 live pages",
      "300 AI credits / month",
      "All-time analytics + API access",
      "Unlimited custom skin presets",
      "Custom domain (coming soon)",
      "Team members (coming soon)",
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
