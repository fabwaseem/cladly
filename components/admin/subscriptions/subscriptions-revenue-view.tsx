"use client";

import { CalendarBlank, WarningCircle } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";

import { AdminKpiItem, AdminKpiPanel } from "@/components/admin/admin-kpi-panel";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { useAdminRevenue } from "@/lib/hooks/use-admin-subscriptions";
import { cn } from "@/lib/utils";

const RANGES = [
  { label: "7 days", days: 7 },
  { label: "30 days", days: 30 },
  { label: "90 days", days: 90 },
] as const;

function formatUsd(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function SubscriptionsRevenueView() {
  const [range, setRange] = useState(30);
  const { data, isPending, error } = useAdminRevenue(range);

  if (isPending) {
    return (
      <Card className="p-8 text-center text-sm text-clad-ink-muted">
        Loading revenue data...
      </Card>
    );
  }

  if (error || !data) {
    return (
      <Card className="border-clad-error/20 bg-clad-error/5 p-6 text-sm text-clad-error">
        {error instanceof Error ? error.message : "Unable to load revenue."}
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-clad-ink-muted">
          {data.source === "stripe"
            ? "Cash collected from Stripe invoices in the selected range."
            : "Estimated MRR from active subscriptions (Stripe not available)."}
        </p>
        <div className="flex items-center gap-2 self-start">
          <CalendarBlank className="size-4 text-clad-ink-muted" weight="duotone" />
          <div className="inline-flex rounded-clad-full border border-clad-border-strong bg-clad-surface p-1 shadow-sm">
            {RANGES.map((option) => (
              <button
                key={option.days}
                type="button"
                onClick={() => setRange(option.days)}
                className={cn(
                  "rounded-clad-full px-3.5 py-1.5 text-xs font-semibold transition-all",
                  range === option.days
                    ? "bg-clad-accent text-white shadow-[0_4px_12px_rgba(91,79,232,0.35)]"
                    : "text-clad-ink-muted hover:text-clad-ink",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <AdminKpiPanel title="Revenue" description={`Last ${data.rangeDays} days`}>
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          <AdminKpiItem
            label={data.source === "stripe" ? "Gross revenue" : "Est. MRR"}
            kpi={{ value: formatUsd(data.monthlyRevenueUsd), change: null }}
          />
          <AdminKpiItem
            label="Annual run rate"
            kpi={{ value: formatUsd(data.annualRevenueUsd), change: null }}
          />
          <AdminKpiItem
            label="Refunds"
            kpi={{ value: formatUsd(data.refundsUsd), change: null }}
          />
          <AdminKpiItem
            label="Failed / past due"
            kpi={{ value: data.failedPaymentsCount, change: null }}
          />
        </div>
      </AdminKpiPanel>

      <div className="grid gap-6 lg:grid-cols-2">
        <AdminKpiPanel title="Subscription health">
          <div className="grid gap-6 sm:grid-cols-3">
            <AdminKpiItem
              label="Active"
              kpi={{ value: data.activeSubscriptions, change: null }}
            />
            <AdminKpiItem
              label="Trialing"
              kpi={{ value: data.trialingSubscriptions, change: null }}
            />
            <AdminKpiItem
              label="Past due"
              kpi={{ value: data.pastDueSubscriptions, change: null }}
            />
          </div>
        </AdminKpiPanel>

        <Card className="overflow-hidden p-0">
          <div className="border-b border-clad-border bg-clad-surface-2/30 px-5 py-4">
            <CardTitle className="text-base">Top customers</CardTitle>
            <CardDescription className="mt-0.5 text-xs">
              By paid invoice total in range
            </CardDescription>
          </div>
          <div className="divide-y divide-clad-border/70">
            {data.topCustomers.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-clad-ink-muted">
                No payment data in this range.
              </p>
            ) : (
              data.topCustomers.map((customer) => (
                <div
                  key={customer.stripeCustomerId}
                  className="flex items-center justify-between gap-3 px-5 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-clad-ink">{customer.name}</p>
                    <p className="truncate text-xs text-clad-ink-muted">
                      {customer.email ?? customer.stripeCustomerId}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-semibold text-clad-ink">
                      {formatUsd(customer.totalPaidUsd)}
                    </p>
                    {customer.userId ? (
                      <Link
                        href={`/admin/users/${customer.userId}`}
                        className="text-xs font-medium text-clad-accent hover:underline"
                      >
                        View user
                      </Link>
                    ) : null}
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="border-b border-clad-border bg-clad-surface-2/30 px-5 py-4">
          <CardTitle className="flex items-center gap-2 text-base">
            <WarningCircle className="size-4 text-clad-warning" weight="fill" />
            Failed payments
          </CardTitle>
          <CardDescription className="mt-0.5 text-xs">
            Open invoices with failed attempts or past-due subscriptions
          </CardDescription>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-clad-border text-xs uppercase tracking-wide text-clad-ink-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">User</th>
                <th className="px-5 py-3 font-semibold">Amount</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Date</th>
                <th className="px-5 py-3 font-semibold" />
              </tr>
            </thead>
            <tbody>
              {data.failedPayments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-clad-ink-muted">
                    No failed payments in this range.
                  </td>
                </tr>
              ) : (
                data.failedPayments.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-clad-border/70 last:border-0"
                  >
                    <td className="px-5 py-3">
                      {item.userEmail ?? "Unknown"}
                      {item.userId ? (
                        <Link
                          href={`/admin/users/${item.userId}`}
                          className="ml-2 text-xs font-medium text-clad-accent hover:underline"
                        >
                          View
                        </Link>
                      ) : null}
                    </td>
                    <td className="px-5 py-3">
                      {item.amountUsd > 0 ? formatUsd(item.amountUsd) : "—"}
                    </td>
                    <td className="px-5 py-3 capitalize">{item.status.replace(/_/g, " ")}</td>
                    <td className="px-5 py-3 text-clad-ink-muted">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {item.hostedInvoiceUrl ? (
                        <a
                          href={item.hostedInvoiceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sm font-semibold text-clad-accent hover:underline"
                        >
                          Invoice
                        </a>
                      ) : null}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
