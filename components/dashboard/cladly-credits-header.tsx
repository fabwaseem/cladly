"use client";

import { CircleNotch, Plus, Sparkle } from "@phosphor-icons/react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { CREDIT_PACK_SIZE } from "@/lib/billing/plans";
import { dashboardRoutes } from "@/lib/dashboard/nav";
import { useBuyCreditPack } from "@/lib/hooks/use-buy-credit-pack";
import { usePlan } from "@/lib/hooks/use-plan";
import { cn } from "@/lib/utils";

type CladlyCreditsHeaderProps = {
  /** Compact: number + buy only (fits tight headers). */
  compact?: boolean;
  className?: string;
};

export function CladlyCreditsHeader({
  compact = false,
  className,
}: CladlyCreditsHeaderProps) {
  const {
    aiEnabled,
    aiCredits,
    billingEnabled,
    isPending,
    status,
  } = usePlan();
  const { purchaseCreditPack, buyingCredits } = useBuyCreditPack();

  if (!aiEnabled) return null;

  const creditPackAvailable = status?.creditPackAvailable ?? false;
  const canBuy = billingEnabled && creditPackAvailable;
  const lowBalance =
    aiCredits.allowance > 0 && aiCredits.remaining <= Math.max(2, aiCredits.allowance * 0.2);

  return (
    <div
      className={cn(
        "flex h-9 items-center rounded-full border border-clad-border bg-clad-surface",
        compact ? "gap-0.5 pl-2 pr-1" : "gap-1 pl-2.5 pr-1",
        lowBalance && !isPending && "border-clad-accent/30",
        className,
      )}
      title={
        isPending
          ? undefined
          : `${aiCredits.remaining} of ${aiCredits.allowance} Cladly credits remaining`
      }
    >
      <Sparkle
        className={cn(
          "shrink-0 text-clad-accent",
          compact ? "h-3.5 w-3.5" : "h-4 w-4",
        )}
        weight="duotone"
      />
      {isPending ? (
        <CircleNotch className="mx-1.5 h-3.5 w-3.5 animate-spin text-clad-ink-muted" />
      ) : (
        <span
          className={cn(
            "tabular-nums font-semibold text-clad-ink",
            compact ? "px-1 text-sm" : "px-1.5 text-sm",
          )}
        >
          {aiCredits.remaining}
          {!compact ? (
            <span className="hidden font-normal text-clad-ink-muted lg:inline">
              {" "}
              / {aiCredits.allowance}
            </span>
          ) : null}
        </span>
      )}
      {!compact ? (
        <span className="hidden text-xs text-clad-ink-muted sm:inline">credits</span>
      ) : null}
      {canBuy ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-7 w-7 shrink-0 rounded-full text-clad-accent hover:bg-clad-accent-subtle hover:text-clad-accent"
          disabled={buyingCredits || isPending}
          aria-label={`Buy ${CREDIT_PACK_SIZE} more Cladly credits`}
          onClick={() => void purchaseCreditPack()}
        >
          {buyingCredits ? (
            <CircleNotch className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Plus className="h-3.5 w-3.5" weight="bold" />
          )}
        </Button>
      ) : billingEnabled ? (
        <Button
          variant="ghost"
          size="sm"
          className="hidden h-7 shrink-0 rounded-full px-2 text-xs font-medium text-clad-ink-muted hover:text-clad-ink sm:inline-flex"
          asChild
        >
          <Link href={dashboardRoutes.billing}>Billing</Link>
        </Button>
      ) : null}
    </div>
  );
}
