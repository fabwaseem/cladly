"use client";

import { Crown } from "@phosphor-icons/react";

import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { planDisplayName } from "@/lib/billing/plans";
import type { PlanTier } from "@/lib/billing/tiers";
import { cn } from "@/lib/utils";

type BillingCardProps = {
  tier: PlanTier;
  cancelAtPeriodEnd?: boolean;
  periodEndLabel?: string | null;
  aiEnabled?: boolean;
  action?: React.ReactNode;
  manageBilling?: React.ReactNode;
  className?: string;
};

export function BillingCard({
  tier,
  cancelAtPeriodEnd = false,
  periodEndLabel,
  aiEnabled = true,
  action,
  manageBilling,
  className,
}: BillingCardProps) {
  const currentPlanName = planDisplayName(tier);

  return (
    <Card className={cn("p-6", className)}>
      <div className="flex items-start gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-clad-accent-subtle text-clad-accent">
          <Crown className="h-5 w-5" weight="duotone" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex w-full items-center gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <CardTitle>{currentPlanName} plan</CardTitle>
              <Badge variant="neutral">Current</Badge>
            </div>
            <div className="ml-auto flex shrink-0 items-center gap-2">
              {manageBilling}
              {action}
            </div>
          </div>
          <CardDescription className="mt-1">
            {cancelAtPeriodEnd && periodEndLabel
              ? `Cancels on ${periodEndLabel} — resubscribe below to keep access.`
              : tier === "free"
                ? aiEnabled
                  ? "Upgrade to unlock advanced analytics, AI, and email collection."
                  : "Upgrade to unlock advanced analytics and email collection."
                : "Thank you for supporting Cladly."}
          </CardDescription>
        </div>
      </div>


    </Card>
  );
}
