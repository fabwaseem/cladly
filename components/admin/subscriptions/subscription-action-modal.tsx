"use client";

import { GearSix } from "@phosphor-icons/react";
import { useState } from "react";

import { SubscriptionStatusBadge } from "@/components/admin/subscriptions/subscription-status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { AdminSubscriptionListItem } from "@/lib/admin/subscription-types";
import { runAdminSubscriptionAction } from "@/lib/api/admin-subscriptions-client";
import { planDisplayName } from "@/lib/billing/plans";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

type SubscriptionActionModalProps = {
  subscription: AdminSubscriptionListItem;
  onClose: () => void;
  onSuccess: () => void;
};

type ActionMode =
  | "change_plan"
  | "grant_comp"
  | "cancel"
  | "reactivate"
  | "extend_trial"
  | "sync"
  | "refund";

export function SubscriptionActionModal({
  subscription,
  onClose,
  onSuccess,
}: SubscriptionActionModalProps) {
  const [mode, setMode] = useState<ActionMode>("change_plan");
  const [plan, setPlan] = useState<"pro" | "business" | "free">("pro");
  const [compPlan, setCompPlan] = useState<"pro" | "business">("pro");
  const [immediate, setImmediate] = useState(false);
  const [trialDays, setTrialDays] = useState("14");
  const [paymentIntentId, setPaymentIntentId] = useState("");
  const [chargeId, setChargeId] = useState("");
  const [refundAmount, setRefundAmount] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    try {
      switch (mode) {
        case "change_plan":
          await runAdminSubscriptionAction(subscription.id, "change_plan", { plan });
          break;
        case "grant_comp":
          await runAdminSubscriptionAction(subscription.id, "grant_comp", {
            compPlan,
          });
          break;
        case "cancel":
          await runAdminSubscriptionAction(subscription.id, "cancel", { immediate });
          break;
        case "reactivate":
          await runAdminSubscriptionAction(subscription.id, "reactivate");
          break;
        case "extend_trial":
          await runAdminSubscriptionAction(subscription.id, "extend_trial", {
            trialDays: Number(trialDays),
          });
          break;
        case "sync":
          await runAdminSubscriptionAction(subscription.id, "sync");
          break;
        case "refund":
          await runAdminSubscriptionAction(subscription.id, "refund", {
            paymentIntentId: paymentIntentId || undefined,
            chargeId: chargeId || undefined,
            refundAmount: refundAmount ? Number(refundAmount) * 100 : undefined,
          });
          break;
      }
      toast.success("Subscription updated.");
      onSuccess();
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Action failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-clad-ink/40"
        aria-label="Close"
        onClick={onClose}
      />
      <Card className="relative z-10 w-full max-w-lg space-y-4 p-6">
        <div className="flex items-start gap-3">
          <GearSix className="mt-0.5 size-5 shrink-0 text-clad-accent" weight="duotone" />
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-lg font-bold">Manage subscription</h2>
            <p className="mt-0.5 truncate text-sm text-clad-ink-muted">
              {subscription.userName} · {subscription.userEmail}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium capitalize text-clad-ink">
                {planDisplayName(subscription.plan)}
              </span>
              <SubscriptionStatusBadge status={subscription.status} />
            </div>
          </div>
        </div>

        <Select value={mode} onChange={(e) => setMode(e.target.value as ActionMode)}>
          <option value="change_plan">Upgrade / downgrade plan</option>
          <option value="grant_comp">Grant complimentary plan</option>
          <option value="cancel">Cancel subscription</option>
          <option value="reactivate">Reactivate subscription</option>
          <option value="extend_trial">Extend trial</option>
          <option value="sync">Sync from Stripe</option>
          <option value="refund">Issue refund</option>
        </Select>

        {mode === "change_plan" ? (
          <Select
            value={plan}
            onChange={(e) => setPlan(e.target.value as typeof plan)}
          >
            <option value="pro">Pro</option>
            <option value="business">Studio</option>
            <option value="free">Launch (free)</option>
          </Select>
        ) : null}

        {mode === "grant_comp" ? (
          <Select
            value={compPlan}
            onChange={(e) => setCompPlan(e.target.value as typeof compPlan)}
          >
            <option value="pro">Pro (complimentary)</option>
            <option value="business">Studio (complimentary)</option>
          </Select>
        ) : null}

        {mode === "cancel" ? (
          <label className="flex items-center gap-2 text-sm text-clad-ink-muted">
            <input
              type="checkbox"
              checked={immediate}
              onChange={(e) => setImmediate(e.target.checked)}
            />
            Cancel immediately (otherwise at period end)
          </label>
        ) : null}

        {mode === "extend_trial" ? (
          <Input
            type="number"
            min={1}
            value={trialDays}
            onChange={(e) => setTrialDays(e.target.value)}
            placeholder="Trial days"
          />
        ) : null}

        {mode === "refund" ? (
          <div className="space-y-3">
            <Input
              value={paymentIntentId}
              onChange={(e) => setPaymentIntentId(e.target.value)}
              placeholder="Payment intent ID (pi_...)"
            />
            <Input
              value={chargeId}
              onChange={(e) => setChargeId(e.target.value)}
              placeholder="Or charge ID (ch_...)"
            />
            <Input
              type="number"
              value={refundAmount}
              onChange={(e) => setRefundAmount(e.target.value)}
              placeholder="Partial refund amount (USD, optional)"
            />
          </div>
        ) : null}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={() => void submit()}
            disabled={loading}
            className={cn(mode === "cancel" && immediate && "bg-clad-error hover:bg-clad-error/90")}
          >
            {loading ? "Working..." : "Apply"}
          </Button>
        </div>
      </Card>
    </div>
  );
}
