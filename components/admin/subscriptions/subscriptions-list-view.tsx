"use client";

import {
  CaretLeft,
  CaretRight,
  CreditCard,
  MagnifyingGlass,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { SubscriptionActionModal } from "@/components/admin/subscriptions/subscription-action-modal";
import { SubscriptionStatusBadge } from "@/components/admin/subscriptions/subscription-status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type {
  AdminSubscriptionListItem,
  AdminSubscriptionSortField,
  AdminSubscriptionStatus,
} from "@/lib/admin/subscription-types";
import { planDisplayName } from "@/lib/billing/plans";
import { formatShortDate } from "@/lib/format/date";
import { useAdminSubscriptions } from "@/lib/hooks/use-admin-subscriptions";

const PAGE_SIZE = 20;

export function SubscriptionsListView() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [plan, setPlan] = useState("all");
  const [status, setStatus] = useState<AdminSubscriptionStatus>("all");
  const [cancelFilter, setCancelFilter] = useState("all");
  const [sortBy, setSortBy] = useState<AdminSubscriptionSortField>("createdAt");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [activeSub, setActiveSub] = useState<AdminSubscriptionListItem | null>(null);

  const query = useMemo(
    () => ({
      search: debouncedSearch,
      plan,
      status,
      cancelAtPeriodEnd:
        cancelFilter === "pending" ? true : cancelFilter === "active" ? false : undefined,
      sortBy,
      sortDirection,
      page,
      pageSize: PAGE_SIZE,
    }),
    [debouncedSearch, plan, status, cancelFilter, sortBy, sortDirection, page],
  );

  const { data, isPending, refetch } = useAdminSubscriptions(query);
  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;

  function applySearch() {
    setDebouncedSearch(search.trim());
    setPage(1);
  }

  return (
    <>
      <Card className="overflow-hidden p-0">
        <div className="space-y-4 border-b border-clad-border bg-clad-surface-2/40 p-4">
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <MagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-clad-ink-muted" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && applySearch()}
                placeholder="Search user name or email..."
                className="pl-10"
              />
            </div>
            <Button onClick={applySearch}>Search</Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <Select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as AdminSubscriptionStatus);
                setPage(1);
              }}
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="trialing">Trialing</option>
              <option value="past_due">Past due</option>
              <option value="canceled">Canceled</option>
              <option value="incomplete">Incomplete</option>
            </Select>
            <Select
              value={plan}
              onChange={(e) => {
                setPlan(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All plans</option>
              <option value="free">Launch</option>
              <option value="pro">Pro</option>
              <option value="business">Studio</option>
            </Select>
            <Select
              value={cancelFilter}
              onChange={(e) => {
                setCancelFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All cancellations</option>
              <option value="pending">Cancel at period end</option>
              <option value="active">Not canceling</option>
            </Select>
            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as AdminSubscriptionSortField)}
            >
              <option value="createdAt">Sort: Created</option>
              <option value="currentPeriodEnd">Sort: Period end</option>
              <option value="plan">Sort: Plan</option>
              <option value="status">Sort: Status</option>
            </Select>
            <Select
              value={sortDirection}
              onChange={(e) => setSortDirection(e.target.value as "asc" | "desc")}
            >
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </Select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="border-b border-clad-border bg-clad-surface-2/30 text-xs uppercase tracking-wide text-clad-ink-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">User</th>
                <th className="px-4 py-3 font-semibold">Plan</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Billing</th>
                <th className="px-4 py-3 font-semibold">Period end</th>
                <th className="px-4 py-3 font-semibold">Created</th>
                <th className="px-4 py-3 font-semibold" />
              </tr>
            </thead>
            <tbody>
              {isPending ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-clad-ink-muted">
                    Loading subscriptions...
                  </td>
                </tr>
              ) : data?.subscriptions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-clad-ink-muted">
                    <CreditCard className="mx-auto mb-2 size-8 opacity-50" />
                    No subscriptions match your filters.
                  </td>
                </tr>
              ) : (
                data?.subscriptions.map((sub) => (
                  <tr
                    key={sub.id}
                    className="border-b border-clad-border/70 transition-colors hover:bg-clad-surface-2/40"
                  >
                    <td className="px-4 py-3">
                      <div className="font-medium text-clad-ink">{sub.userName}</div>
                      <div className="text-xs text-clad-ink-muted">{sub.userEmail}</div>
                      {sub.userStatus !== "active" ? (
                        <span className="mt-1 inline-block text-[10px] uppercase tracking-wide text-clad-warning">
                          User {sub.userStatus}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">{planDisplayName(sub.plan)}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <SubscriptionStatusBadge status={sub.status} />
                        {sub.cancelAtPeriodEnd ? (
                          <span className="text-[10px] font-medium text-clad-warning">
                            Cancels at period end
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3 capitalize text-clad-ink-muted">
                      {sub.billingInterval}
                    </td>
                    <td className="px-4 py-3 text-clad-ink-muted">
                      {formatShortDate(sub.currentPeriodEnd)}
                    </td>
                    <td className="px-4 py-3 text-clad-ink-muted">
                      {formatShortDate(sub.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <Link
                          href={`/admin/users/${sub.userId}`}
                          className="text-sm font-medium text-clad-ink-muted hover:text-clad-accent"
                        >
                          User
                        </Link>
                        <button
                          type="button"
                          onClick={() => setActiveSub(sub)}
                          className="text-sm font-semibold text-clad-accent hover:underline"
                        >
                          Manage
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-clad-border px-4 py-3">
          <p className="text-xs text-clad-ink-muted">
            {data ? `${data.total.toLocaleString()} subscriptions total` : "—"}
          </p>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <CaretLeft className="size-4" />
            </Button>
            <span className="text-xs font-medium text-clad-ink-muted">
              Page {page} of {totalPages}
            </span>
            <Button
              size="sm"
              variant="secondary"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              <CaretRight className="size-4" />
            </Button>
          </div>
        </div>
      </Card>

      {activeSub ? (
        <SubscriptionActionModal
          subscription={activeSub}
          onClose={() => setActiveSub(null)}
          onSuccess={() => void refetch()}
        />
      ) : null}
    </>
  );
}
