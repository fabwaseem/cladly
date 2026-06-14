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
  percentOff: number | null;
  amountOff: number | null;
  currency: string | null;
}) {
  if (coupon.percentOff) return `${coupon.percentOff}% off`;
  if (coupon.amountOff) {
    const usd = coupon.amountOff / 100;
    return `$${usd.toFixed(2)} off`;
  }
  return "—";
}

export function SubscriptionsCouponsView() {
  const { data, isPending, refetch } = useAdminCoupons();
  const [createOpen, setCreateOpen] = useState(false);
  const [createType, setCreateType] = useState<"coupon" | "promo">("coupon");
  const [name, setName] = useState("");
  const [percentOff, setPercentOff] = useState("");
  const [amountOff, setAmountOff] = useState("");
  const [duration, setDuration] = useState<"once" | "repeating" | "forever">("once");
  const [durationMonths, setDurationMonths] = useState("3");
  const [maxRedemptions, setMaxRedemptions] = useState("");
  const [couponId, setCouponId] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    setLoading(true);
    try {
      if (createType === "coupon") {
        await createAdminCoupon({
          name,
          percentOff: percentOff ? Number(percentOff) : undefined,
          amountOff: amountOff ? Number(amountOff) * 100 : undefined,
          duration,
          durationInMonths:
            duration === "repeating" ? Number(durationMonths) : undefined,
          maxRedemptions: maxRedemptions ? Number(maxRedemptions) : undefined,
        });
        toast.success("Coupon created.");
      } else {
        await createAdminPromoCode({
          couponId,
          code: promoCode,
          maxRedemptions: maxRedemptions ? Number(maxRedemptions) : undefined,
        });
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
    setName("");
    setPercentOff("");
    setAmountOff("");
    setDuration("once");
    setDurationMonths("3");
    setMaxRedemptions("");
    setCouponId("");
    setPromoCode("");
  }

  if (isPending) {
    return (
      <Card className="p-8 text-center text-sm text-clad-ink-muted">
        Loading coupons...
      </Card>
    );
  }

  if (!data?.stripeConfigured) {
    return (
      <Card className="border-clad-warning/20 bg-clad-warning/5 p-6 text-sm text-clad-ink-muted">
        Stripe is not configured. Coupon and promo code management requires Stripe API keys.
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="size-4" />
          Create coupon or promo
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="overflow-hidden p-0">
          <div className="border-b border-clad-border bg-clad-surface-2/30 px-5 py-4">
            <h3 className="font-display text-base font-bold">Coupons</h3>
            <p className="mt-0.5 text-xs text-clad-ink-muted">
              Discount definitions in Stripe
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-clad-border text-xs uppercase tracking-wide text-clad-ink-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Name</th>
                  <th className="px-5 py-3 font-semibold">Discount</th>
                  <th className="px-5 py-3 font-semibold">Duration</th>
                  <th className="px-5 py-3 font-semibold">Redeemed</th>
                </tr>
              </thead>
              <tbody>
                {data.coupons.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-clad-ink-muted">
                      No coupons yet.
                    </td>
                  </tr>
                ) : (
                  data.coupons.map((coupon) => (
                    <tr
                      key={coupon.id}
                      className="border-b border-clad-border/70 last:border-0"
                    >
                      <td className="px-5 py-3">
                        <div className="font-medium">{coupon.name ?? coupon.id}</div>
                        <div className="text-xs text-clad-ink-muted">{coupon.id}</div>
                      </td>
                      <td className="px-5 py-3">{formatDiscount(coupon)}</td>
                      <td className="px-5 py-3 capitalize">{coupon.duration}</td>
                      <td className="px-5 py-3">
                        {coupon.timesRedeemed}
                        {coupon.maxRedemptions ? ` / ${coupon.maxRedemptions}` : ""}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="overflow-hidden p-0">
          <div className="border-b border-clad-border bg-clad-surface-2/30 px-5 py-4">
            <h3 className="font-display text-base font-bold">Promo codes</h3>
            <p className="mt-0.5 text-xs text-clad-ink-muted">
              Customer-facing codes linked to coupons
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-clad-border text-xs uppercase tracking-wide text-clad-ink-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Code</th>
                  <th className="px-5 py-3 font-semibold">Coupon</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Redeemed</th>
                </tr>
              </thead>
              <tbody>
                {data.promoCodes.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-clad-ink-muted">
                      <Ticket className="mx-auto mb-2 size-8 opacity-50" />
                      No promo codes yet.
                    </td>
                  </tr>
                ) : (
                  data.promoCodes.map((promo) => (
                    <tr
                      key={promo.id}
                      className="border-b border-clad-border/70 last:border-0"
                    >
                      <td className="px-5 py-3 font-mono font-semibold">{promo.code}</td>
                      <td className="px-5 py-3 text-xs text-clad-ink-muted">
                        {promo.couponId}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[11px] font-semibold",
                            promo.active
                              ? "bg-clad-success/10 text-clad-success"
                              : "bg-clad-surface-2 text-clad-ink-muted",
                          )}
                        >
                          {promo.active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        {promo.timesRedeemed}
                        {promo.maxRedemptions ? ` / ${promo.maxRedemptions}` : ""}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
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
          <Card className="relative z-10 w-full max-w-lg space-y-4 p-6">
            <h2 className="font-display text-lg font-bold">Create discount</h2>
            <Select
              value={createType}
              onChange={(e) => setCreateType(e.target.value as "coupon" | "promo")}
            >
              <option value="coupon">New coupon</option>
              <option value="promo">Promo code for existing coupon</option>
            </Select>

            {createType === "coupon" ? (
              <>
                <Input
                  placeholder="Coupon name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input
                    type="number"
                    placeholder="Percent off"
                    value={percentOff}
                    onChange={(e) => setPercentOff(e.target.value)}
                  />
                  <Input
                    type="number"
                    placeholder="Amount off (USD)"
                    value={amountOff}
                    onChange={(e) => setAmountOff(e.target.value)}
                  />
                </div>
                <Select
                  value={duration}
                  onChange={(e) =>
                    setDuration(e.target.value as typeof duration)
                  }
                >
                  <option value="once">Once</option>
                  <option value="repeating">Repeating</option>
                  <option value="forever">Forever</option>
                </Select>
                {duration === "repeating" ? (
                  <Input
                    type="number"
                    placeholder="Duration in months"
                    value={durationMonths}
                    onChange={(e) => setDurationMonths(e.target.value)}
                  />
                ) : null}
              </>
            ) : (
              <>
                <Select
                  value={couponId}
                  onChange={(e) => setCouponId(e.target.value)}
                >
                  <option value="">Select coupon</option>
                  {data.coupons.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name ?? c.id}
                    </option>
                  ))}
                </Select>
                <Input
                  placeholder="Promo code (e.g. LAUNCH20)"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                />
              </>
            )}

            <Input
              type="number"
              placeholder="Max redemptions (optional)"
              value={maxRedemptions}
              onChange={(e) => setMaxRedemptions(e.target.value)}
            />

            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
              <Button onClick={() => void handleCreate()} disabled={loading}>
                {loading ? "Creating..." : "Create"}
              </Button>
            </div>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
