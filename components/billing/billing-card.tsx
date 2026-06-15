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
  usageItems?: Array<{
    label: string;
    used: number;
    limit: number | null;
  }>;
  action?: React.ReactNode;
  manageBilling?: React.ReactNode;
  className?: string;
};

export function BillingCard({
  tier,
  cancelAtPeriodEnd = false,
  periodEndLabel,
  aiEnabled = true,
  usageItems = [],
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

      {usageItems.length > 0 ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {usageItems.map((item) => {
            const percent =
              item.limit !== null
                ? Math.min((item.used / item.limit) * 100, 100)
                : 100;

            return (
              <div
                key={item.label}
                className="rounded-clad-md border border-clad-border bg-clad-surface-2/60 p-4"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-sm font-medium text-clad-ink">{item.label}</p>
                  <p className="font-mono text-xs text-clad-ink-muted">
                    {item.used.toLocaleString()}
                    {item.limit !== null
                      ? ` / ${item.limit.toLocaleString()}`
                      : " · unlimited"}
                  </p>
                </div>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-clad-surface">
                  <div
                    className={cn(
                      "h-full rounded-full",
                      item.limit !== null
                        ? "bg-gradient-to-r from-clad-accent to-clad-accent-mid"
                        : "bg-clad-success/40",
                    )}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </Card>
  );
}
