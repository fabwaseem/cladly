"use client";

import { CircleNotch, CreditCard } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";

type ManageSubscriptionButtonProps = {
  loading?: boolean;
  disabled?: boolean;
  onClick: () => void;
  variant?: "button" | "card";
};

export function ManageSubscriptionButton({
  loading = false,
  disabled = false,
  onClick,
  variant = "card",
}: ManageSubscriptionButtonProps) {
  if (variant === "button") {
    return (
      <Button
        variant="secondary"
        size="sm"
        disabled={disabled || loading}
        onClick={onClick}
      >
        {loading ? (
          <CircleNotch className="h-4 w-4 animate-spin" />
        ) : (
          "Manage billing"
        )}
      </Button>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-clad-copper/15 text-clad-copper">
            <CreditCard className="h-5 w-5" weight="duotone" />
          </div>
          <div>
            <CardTitle>Payment & invoices</CardTitle>
            <CardDescription>
              Update your payment method, view invoices, or change your subscription.
            </CardDescription>
          </div>
        </div>
        <Button
          variant="secondary"
          size="sm"
          disabled={disabled || loading}
          onClick={onClick}
        >
          {loading ? (
            <CircleNotch className="h-4 w-4 animate-spin" />
          ) : (
            "Manage billing"
          )}
        </Button>
      </div>
    </Card>
  );
}
