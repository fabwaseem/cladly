"use client";

import { CircleNotch } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import type { PaidPlanId } from "@/lib/billing/plans";
import { planDisplayName } from "@/lib/billing/plans";
import { TIER_RANK, type PlanTier } from "@/lib/billing/tiers";

type UpgradeButtonProps = {
  tier: PlanTier;
  targetPlan: PaidPlanId;
  loading?: boolean;
  disabled?: boolean;
  onClick: (plan: PaidPlanId) => void;
  size?: "default" | "sm";
  className?: string;
};

export function UpgradeButton({
  tier,
  targetPlan,
  loading = false,
  disabled = false,
  onClick,
  size = "sm",
  className,
}: UpgradeButtonProps) {
  const label =
    tier === "free"
      ? `Get ${planDisplayName(targetPlan)}`
      : TIER_RANK[targetPlan] > TIER_RANK[tier]
        ? `Upgrade to ${planDisplayName(targetPlan)}`
        : `Downgrade to ${planDisplayName(targetPlan)}`;

  return (
    <Button
      size={size}
      className={className}
      disabled={disabled || loading}
      onClick={() => onClick(targetPlan)}
    >
      {loading ? <CircleNotch className="h-4 w-4 animate-spin" /> : label}
    </Button>
  );
}
