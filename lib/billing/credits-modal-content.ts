import { AI_CREDITS_MONTHLY, planDisplayName } from "@/lib/billing/plans";
import type { PlanTier } from "@/lib/billing/tiers";
import { formatShortDate } from "@/lib/format/date";

export type CreditsExhaustedModalContent = {
  title: string;
  description: string;
  showUpgrade: boolean;
  upgradeLabel: string;
  upgradeTier: PlanTier | null;
};

function resetOnPhrase(periodEnd?: string): string {
  if (periodEnd) {
    return `on ${formatShortDate(periodEnd)}`;
  }
  return "at the start of your next billing period";
}

function resetSentence(periodEnd?: string): string {
  return `Credits reset ${resetOnPhrase(periodEnd)}.`;
}

/** Copy + CTA for the AI credits exhausted modal and inline hints. */
export function getCreditsExhaustedModalContent(options: {
  billingEnabled: boolean;
  tier: PlanTier;
  periodEnd?: string;
}): CreditsExhaustedModalContent {
  const { billingEnabled, tier, periodEnd } = options;
  const title = "AI credits used up";
  const reset = resetSentence(periodEnd);
  const orWait = `or wait until credits reset ${resetOnPhrase(periodEnd)}`;

  if (!billingEnabled) {
    const allowance = AI_CREDITS_MONTHLY.free;
    return {
      title,
      description: `You've used all ${allowance} AI credits for this month. ${reset}`,
      showUpgrade: false,
      upgradeLabel: "",
      upgradeTier: null,
    };
  }

  if (tier === "business") {
    const allowance = AI_CREDITS_MONTHLY.business;
    return {
      title,
      description: `You've used all ${allowance} Studio AI credits for this billing period. ${reset}`,
      showUpgrade: false,
      upgradeLabel: "",
      upgradeTier: null,
    };
  }

  if (tier === "pro") {
    const studioName = planDisplayName("business");
    const studioCredits = AI_CREDITS_MONTHLY.business;
    return {
      title,
      description: `You've used all ${AI_CREDITS_MONTHLY.pro} Pro AI credits for this billing period. Upgrade to ${studioName} for ${studioCredits} credits per month, ${orWait}.`,
      showUpgrade: true,
      upgradeLabel: `Upgrade to ${studioName}`,
      upgradeTier: "business",
    };
  }

  return {
    title,
    description: `You've used all ${AI_CREDITS_MONTHLY.free} Launch AI credits for this billing period. Upgrade for more monthly credits, ${orWait}.`,
    showUpgrade: true,
    upgradeLabel: "View plans",
    upgradeTier: "pro",
  };
}

export function getCreditsExhaustedHint(options: {
  billingEnabled: boolean;
  tier: PlanTier;
  periodEnd?: string;
}): string {
  return getCreditsExhaustedModalContent(options).description;
}
