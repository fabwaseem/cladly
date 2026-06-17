"use client";

import { CircleNotch, Sparkle } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import {
  AI_CREDIT_COSTS,
} from "@/lib/billing/plans";
import type { CreditPackConfig } from "@/lib/billing/credit-pack-config";
import { DEFAULT_CREDIT_PACK_CONFIG } from "@/lib/billing/credit-pack-config";
import { cn } from "@/lib/utils";

type CladlyCreditsCardProps = {
  remaining: number;
  allowance: number;
  used: number;
  tierAllowance: number;
  purchased: number;
  creditPackAvailable: boolean;
  creditPack?: CreditPackConfig;
  buyingCredits: boolean;
  onBuyCredits: () => void;
  className?: string;
};

export function CladlyCreditsCard({
  remaining,
  allowance,
  used,
  tierAllowance,
  purchased,
  creditPackAvailable,
  creditPack = DEFAULT_CREDIT_PACK_CONFIG,
  buyingCredits,
  onBuyCredits,
  className,
}: CladlyCreditsCardProps) {
  const percent =
    allowance > 0 ? Math.min((remaining / allowance) * 100, 100) : 0;
  const lowBalance = allowance > 0 && remaining <= Math.max(2, allowance * 0.2);

  return (
    <Card className={cn("p-6", className)}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-clad-accent-subtle text-clad-accent">
            <Sparkle className="h-5 w-5" weight="duotone" />
          </div>
          <div>
            <CardTitle>Cladly credits</CardTitle>
            <CardDescription className="mt-1 max-w-md">
              Lifetime bank for AI features — credits never reset on billing
              cycles.
            </CardDescription>
          </div>
        </div>
        <div className="text-right">
          <p
            className={cn(
              "font-display text-3xl font-bold tabular-nums text-clad-ink",
              lowBalance && "text-clad-accent",
            )}
          >
            {remaining}
          </p>
          <p className="text-xs text-clad-ink-muted">
            of {allowance} available
          </p>
        </div>
      </div>

      <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-clad-surface-2">
        <div
          className="h-full rounded-full bg-gradient-to-r from-clad-accent to-clad-accent-mid"
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-clad-md border border-clad-border bg-clad-surface-2/60 px-3.5 py-2.5">
          <p className="text-xs text-clad-ink-muted">From your plan</p>
          <p className="mt-0.5 font-mono text-sm font-semibold text-clad-ink">
            {tierAllowance}
          </p>
        </div>
        <div className="rounded-clad-md border border-clad-border bg-clad-surface-2/60 px-3.5 py-2.5">
          <p className="text-xs text-clad-ink-muted">Purchased</p>
          <p className="mt-0.5 font-mono text-sm font-semibold text-clad-ink">
            {purchased}
          </p>
        </div>
        <div className="rounded-clad-md border border-clad-border bg-clad-surface-2/60 px-3.5 py-2.5">
          <p className="text-xs text-clad-ink-muted">Used</p>
          <p className="mt-0.5 font-mono text-sm font-semibold text-clad-ink">
            {used}
          </p>
        </div>
      </div>

      <p className="mt-4 text-xs text-clad-ink-muted">
        AI skin generation {AI_CREDIT_COSTS.aiSkin} credits · AI SEO{" "}
        {AI_CREDIT_COSTS.aiSeo} · Page enhance {AI_CREDIT_COSTS.aiEnhance}
      </p>

      {creditPackAvailable ? (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-clad-border pt-5">
          <p className="text-sm text-clad-ink-muted">
            Add {creditPack.quantity} credits for {creditPack.priceDisplay}
          </p>
          <Button
            size="sm"
            disabled={buyingCredits}
            onClick={onBuyCredits}
          >
            {buyingCredits ? (
              <CircleNotch className="h-4 w-4 animate-spin" />
            ) : (
              `Buy ${creditPack.quantity} credits`
            )}
          </Button>
        </div>
      ) : null}
    </Card>
  );
}
