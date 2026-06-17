import { CLADLY_CREDITS, cladlyCreditsForTier } from "@/lib/billing/plans";
import type { BillingInterval } from "@/lib/billing/plans";
import type { PlanTier } from "@/lib/billing/tiers";
import { SKINS } from "../skins/registry";

export type PlanMarketingFeatureItem = {
  id: string;
  label: string;
  included: boolean;
  /** Omit from list when AI is disabled app-wide. */
  aiOnly?: boolean;
};

export type PlanMarketingFeatureSection = {
  title: string;
  items: PlanMarketingFeatureItem[];
};

function item(
  id: string,
  label: string,
  included: boolean,
  options?: { aiOnly?: boolean },
): PlanMarketingFeatureItem {
  return { id, label, included, aiOnly: options?.aiOnly };
}

const FEATURES_BY_TIER: Record<PlanTier, PlanMarketingFeatureSection[]> = {
  free: [
    {
      title: "Pages & skins",
      items: [
        item("pages", "1 bio page", true),
        item("links", "Unlimited links", true),
        item("starter-skins", "5 starter skins", true),
        item("skin-customization", "Skin customization", false),
      ],
    },
    {
      title: "Analytics",
      items: [
        item("analytics-history", "7-day analytics", true),
        item("analytics-advanced", "Advanced analytics", false),
        item("seo-settings", "SEO settings", true),
      ],
    },
    {
      title: "AI & credits",
      items: [
        item("credits", `${CLADLY_CREDITS.free} Cladly credits`, true),
        item("ai-skin", "AI skin generation", false, { aiOnly: true }),
      ],
    },
    {
      title: "Growth",
      items: [
        item("hide-badge", "Remove Cladly badge", false),
        item("newsletter-contact", "Newsletter + contact blocks", false),
        item("audience", "Audience dashboard + CSV", false),
      ],
    },
  ],
  pro: [
    {
      title: "Pages & skins",
      items: [
        item("pages", "1 bio page", true),
        item("links", "Unlimited links", true),
        item("all-skins", "All 15+ skins", true),
        item("skin-customization", "Skin customization", true),
      ],
    },
    {
      title: "Analytics",
      items: [
        item("analytics-history", "90-day analytics", true),
        item("analytics-advanced", "Advanced analytics", false),
        item("seo-settings", "SEO settings", true),
      ],
    },
    {
      title: "AI & credits",
      items: [
        item("credits", `${CLADLY_CREDITS.pro} Cladly credits`, true),
        item("ai-skin", "AI skin generation", true, { aiOnly: true }),
      ],
    },
    {
      title: "Growth",
      items: [
        item("hide-badge", "Remove Cladly badge", true),
        item("newsletter-contact", "Newsletter + contact blocks", true),
        item("audience", "Audience dashboard + CSV", true),
      ],
    },
  ],
  business: [
    {
      title: "Pages & skins",
      items: [
        item("pages", "5 bio pages", true),
        item("links", "Unlimited links", true),
        item("all-skins", "All 15+ skins", true),
        item("skin-customization", "Skin customization", true),
      ],
    },
    {
      title: "Analytics",
      items: [
        item("analytics-alltime", "All-time analytics", true),
        item("analytics-advanced", "Advanced analytics", true),
        item("seo-settings", "SEO settings", true),
      ],
    },
    {
      title: "AI & credits",
      items: [
        item("credits", `${CLADLY_CREDITS.business} Cladly credits`, true),
        item("ai-skin", "AI skin generation", true, {
          aiOnly: true,
        }),
      ],
    },
    {
      title: "Growth",
      items: [
        item("hide-badge", "Remove Cladly badge", true),
        item("newsletter-contact", "Newsletter + contact blocks", true),
        item("audience", "Audience dashboard + CSV", true),
      ],
    },
  ],
};

export function getPlanMarketingFeatures(
  tier: PlanTier,
  aiEnabled = true,
): PlanMarketingFeatureSection[] {
  const sections = FEATURES_BY_TIER[tier];

  if (aiEnabled) return sections;

  return sections
    .map((section) => ({
      ...section,
      items: section.items.filter((feature) => !feature.aiOnly),
    }))
    .filter((section) => section.items.length > 0);
}

/** Short included-only highlights for compact pricing cards (max ~8 per tier). */
export function getCompactPlanFeatures(
  tier: PlanTier,
  aiEnabled = true,
  billingInterval: BillingInterval = "monthly",
): string[] {
  if (tier === "free") {
    return [
      "1 bio page",
      "Unlimited links",
      "5 starter skins",
      "Preview skin customization",
      "7-day analytics",
      "SEO settings",
      ...(aiEnabled ? [`${CLADLY_CREDITS.free} Cladly credits`] : []),
      "Free forever — no card required",
    ];
  }

  if (tier === "pro") {
    const credits = cladlyCreditsForTier("pro", billingInterval);
    return [
      "1 bio page",
      "Unlimited links",
      `All skins & customization`,
      "90-day analytics & SEO",
      ...(aiEnabled
        ? [
            `${credits} Cladly credits`,
            "AI skin generation",
          ]
        : ["Advanced analytics"]),
      "Remove Cladly badge",
      "Audience, newsletter & contact",
    ];
  }

  const credits = cladlyCreditsForTier("business", billingInterval);
  return [
    "5 bio pages",
    "Unlimited links",
    `All skins & unlimited presets`,
    "All-time analytics",
    "Advanced analytics & SEO",
    ...(aiEnabled
      ? [
          `${credits} Cladly credits`,
          "AI skin generation",
        ]
      : []),
    "Everything in Pro",
  ];
}
