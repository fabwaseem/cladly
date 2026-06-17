"use client";

import { useQuery } from "@tanstack/react-query";

import type { BillingStatusDto } from "@/lib/api/billing-client";
import { fetchBillingStatus } from "@/lib/api/billing-client";
import { isAiFeature } from "@/lib/ai/features";
import type { AiFeatureKey, FeatureKey } from "@/lib/billing/plans";
import {
  AI_CREDIT_COSTS,
  hasFeature,
  isSkinAllowedForTier,
} from "@/lib/billing/plans";
import { DEFAULT_CREDIT_PACK_CONFIG } from "@/lib/billing/credit-pack-config";
import type { PlanTier } from "@/lib/billing/tiers";

export const PLAN_QUERY_KEY = ["billing", "status"] as const;

export function usePlan() {
  const query = useQuery({
    queryKey: PLAN_QUERY_KEY,
    queryFn: fetchBillingStatus,
    staleTime: 60_000,
  });

  const status = query.data;
  const tier: PlanTier = status?.tier ?? "free";
  const billingEnabled = status?.billingEnabled ?? false;
  const aiEnabled = status?.aiEnabled ?? false;

  function canUse(feature: FeatureKey): boolean {
    if (isAiFeature(feature) && !aiEnabled) return false;
    if (!billingEnabled) return true;
    return hasFeature(tier, feature);
  }

  function canUseSkin(skinId: string): boolean {
    if (!billingEnabled) return true;
    return isSkinAllowedForTier(skinId, tier);
  }

  function canAffordAi(feature: AiFeatureKey): boolean {
    if (!aiEnabled) return false;
    const cost = AI_CREDIT_COSTS[feature];
    return (status?.usage.aiCreditsRemaining ?? 0) >= cost;
  }

  const aiCredits = {
    used: status?.usage.aiCreditsUsed ?? 0,
    remaining: status?.usage.aiCreditsRemaining ?? 0,
    allowance: status?.usage.aiCreditsAllowance ?? 0,
    purchased: status?.usage.aiCreditsPurchased ?? 0,
    tierAllowance: status?.usage.aiCreditsTierAllowance ?? 0,
  };

  return {
    ...query,
    status,
    tier,
    billingEnabled,
    aiEnabled,
    canUse,
    canUseSkin,
    canAffordAi,
    aiCredits,
    limits: status?.limits,
    usage: status?.usage,
    creditPack: status?.creditPack ?? DEFAULT_CREDIT_PACK_CONFIG,
  };
}

export type PlanContextValue = ReturnType<typeof usePlan>;

export function planFromStatus(status: BillingStatusDto | undefined): PlanTier {
  return status?.tier ?? "free";
}
