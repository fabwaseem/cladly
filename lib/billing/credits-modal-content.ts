import type { CreditPackConfig } from "@/lib/billing/credit-pack-config";
import { getCreditPackConfig } from "@/lib/billing/credit-pack-config";
import {
  CLADLY_CREDITS,
  planDisplayName,
} from "@/lib/billing/plans";
import type { PlanTier } from "@/lib/billing/tiers";

export type CreditsExhaustedModalContent = {
  title: string;
  description: string;
  showUpgrade: boolean;
  showBuyCredits: boolean;
  upgradeLabel: string;
  buyCreditsLabel: string;
  upgradeTier: PlanTier | null;
};

/** Copy + CTA for the AI credits exhausted modal and inline hints. */
export function getCreditsExhaustedModalContent(options: {
  billingEnabled: boolean;
  creditPackAvailable?: boolean;
  tier: PlanTier;
  creditPack?: CreditPackConfig;
}): CreditsExhaustedModalContent {
  const { billingEnabled, creditPackAvailable = false, tier } = options;
  const pack = options.creditPack ?? getCreditPackConfig();
  const title = "Cladly credits used up";
  const buyCreditsLabel = `Buy ${pack.quantity} Cladly credits (${pack.priceDisplay})`;

  if (!billingEnabled) {
    const allowance = CLADLY_CREDITS.free;
    return {
      title,
      description: `You've used all ${allowance} Cladly credits on Launch. Enable billing to upgrade or buy more credits.`,
      showUpgrade: false,
      showBuyCredits: false,
      upgradeLabel: "",
      buyCreditsLabel,
      upgradeTier: null,
    };
  }

  if (tier === "business") {
    const allowance = CLADLY_CREDITS.business;
    return {
      title,
      description: `You've used all ${allowance} Cladly credits on Studio. Buy a credit pack to keep building and refreshing your pages.`,
      showUpgrade: false,
      showBuyCredits: creditPackAvailable,
      upgradeLabel: "",
      buyCreditsLabel,
      upgradeTier: null,
    };
  }

  if (tier === "pro") {
    const studioName = planDisplayName("business");
    const studioCredits = CLADLY_CREDITS.business;
    return {
      title,
      description: `You've used all ${CLADLY_CREDITS.pro} Cladly credits on Pro. Upgrade to ${studioName} for ${studioCredits} total, buy a credit pack, or switch skins for free without AI.`,
      showUpgrade: true,
      showBuyCredits: creditPackAvailable,
      upgradeLabel: `Upgrade to ${studioName}`,
      buyCreditsLabel,
      upgradeTier: "business",
    };
  }

  return {
    title,
    description: `You've used all ${CLADLY_CREDITS.free} Cladly credits on Launch. Upgrade for more Cladly credits or buy a credit pack when available.`,
    showUpgrade: true,
    showBuyCredits: creditPackAvailable,
    upgradeLabel: "View plans",
    buyCreditsLabel,
    upgradeTier: "pro",
  };
}

export function getCreditsExhaustedHint(options: {
  billingEnabled: boolean;
  creditPackAvailable?: boolean;
  tier: PlanTier;
  creditPack?: CreditPackConfig;
}): string {
  return getCreditsExhaustedModalContent(options).description;
}
