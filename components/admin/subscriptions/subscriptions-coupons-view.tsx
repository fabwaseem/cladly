"use client";

import { Plus, Ticket } from "@phosphor-icons/react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  createAdminCoupon,
  createAdminPromoCode,
} from "@/lib/api/admin-subscriptions-client";
import { useAdminCoupons } from "@/lib/hooks/use-admin-subscriptions";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

function formatDiscount(coupon: {
  type: string;
  amount: string;
  currencyCode: string | null;
}) {
  if (coupon.type === "percentage") return `${coupon.amount}% off`;
  if (coupon.type === "flat" || coupon.type === "flat_per_seat") {
    const usd = Number.parseInt(coupon.amount, 10) / 100;
    return `$${usd.toFixed(2)} off`;
  }
  return coupon.amount;
}

export function SubscriptionsCouponsView() {
  const { data, isPending, refetch } = useAdminCoupons();
  const [createOpen, setCreateOpen] = useState(false);
  const [createType, setCreateType] = useState<"coupon" | "promo">("coupon");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<"flat" | "percentage">("percentage");
  const [amount, setAmount] = useState("");
  const [usageLimit, setUsageLimit] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    setLoading(true);
    try {
      const payload = {
        description,
        discountType,
        amount: discountType === "percentage" ? amount : String(Number(amount) * 100),
        code: code || undefined,
        usageLimit: usageLimit ? Number(usageLimit) : undefined,
      };

      if (createType === "coupon") {
        await createAdminCoupon(payload);
        toast.success("Discount created.");
      } else {
        if (!code) {
          toast.error("Promo code is required.");
          return;
        }
        await createAdminPromoCode({ ...payload, code });
        toast.success("Promo code created.");
      }
      setCreateOpen(false);
      resetForm();
      void refetch();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Create failed.");
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setDescription("");
    setDiscountType("percentage");
    setAmount("");
    setUsageLimit("");
    setCode("");
  }

  if (isPending) {
    return (
      <Card className="p-8 text-center text-sm text-clad-ink-muted">
        Loading discounts...
      </Card>
    );
  }

  if (!data?.paddleConfigured) {
    return (
      <Card className="border-clad-warning/20 bg-clad-warning/5 p-6 text-sm text-clad-ink-muted">
        Paddle is not configured. Discount management requires Paddle API keys.
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="size-4" />
          Create discount or promo
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="overflow-hidden p-0">
          <div className="border-b border-clad-border bg-clad-surface-2/30 px-5 py-4">
            <h3 className="font-display text-base font-bold">Discounts</h3>
            <p className="mt-0.5 text-xs text-clad-ink-muted">
              Discount definitions in Paddle
            </p>
          </div>
          <div className="divide-y divide-clad-border/70">
            {data.coupons.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-clad-ink-muted">
                No discounts yet.
              </p>
            ) : (
              data.coupons.map((coupon) => (
                <div key={coupon.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-clad-ink">
                      {coupon.description ?? coupon.id}
                    </p>
                    <p className="text-xs text-clad-ink-muted">
                      {formatDiscount(coupon)} · {coupon.timesUsed} uses
                      {coupon.code ? ` · ${coupon.code}` : ""}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase",
                      coupon.status === "active"
                        ? "bg-clad-success/15 text-clad-success"
                        : "bg-clad-surface-2 text-clad-ink-muted",
                    )}
                  >
                    {coupon.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="overflow-hidden p-0">
          <div className="border-b border-clad-border bg-clad-surface-2/30 px-5 py-4">
            <h3 className="font-display text-base font-bold">Promo codes</h3>
            <p className="mt-0.5 text-xs text-clad-ink-muted">
              Checkout discount codes
            </p>
          </div>
          <div className="divide-y divide-clad-border/70">
            {data.promoCodes.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-clad-ink-muted">
                No promo codes yet.
              </p>
            ) : (
              data.promoCodes.map((promo) => (
                <div key={promo.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="font-mono font-medium text-clad-ink">{promo.code}</p>
                    <p className="text-xs text-clad-ink-muted">
                      {promo.timesRedeemed} redemptions
                    </p>
                  </div>
                  <Ticket className="size-4 shrink-0 text-clad-accent" weight="duotone" />
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {createOpen ? (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <button
            type="button"
            className="absolute inset-0 bg-clad-ink/40"
            aria-label="Close"
            onClick={() => setCreateOpen(false)}
          />
          <Card className="relative z-10 w-full max-w-md space-y-4 p-6">
            <h3 className="font-display text-lg font-bold">Create discount</h3>
            <Select
              value={createType}
              onChange={(e) => setCreateType(e.target.value as "coupon" | "promo")}
            >
              <option value="coupon">Discount</option>
              <option value="promo">Promo code</option>
            </Select>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description"
            />
            <Select
              value={discountType}
              onChange={(e) => setDiscountType(e.target.value as "flat" | "percentage")}
            >
              <option value="percentage">Percentage off</option>
              <option value="flat">Flat amount off (USD)</option>
            </Select>
            <Input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={discountType === "percentage" ? "Percent (e.g. 20)" : "Amount in USD"}
            />
            <Input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder={createType === "promo" ? "Promo code (required)" : "Code (optional)"}
            />
            <Input
              value={usageLimit}
              onChange={(e) => setUsageLimit(e.target.value)}
              placeholder="Usage limit (optional)"
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
              <Button disabled={loading} onClick={() => void handleCreate()}>
                {loading ? "Creating..." : "Create"}
              </Button>
            </div>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
