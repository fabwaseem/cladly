"use client";

import {
  CaretLeft,
  CaretRight,
  DownloadSimple,
  Funnel,
  MagnifyingGlass,
  UsersThree,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { UserStatusBadge } from "@/components/admin/users/user-status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  adminUsersExportUrl,
  runAdminBulkAction,
} from "@/lib/api/admin-users-client";
import type {
  AdminUserSortField,
  AdminUserStatusFilter,
} from "@/lib/admin/user-types";
import { useAdminUsers } from "@/lib/hooks/use-admin-users";
import { formatShortDate } from "@/lib/format/date";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 20;

export function UsersListView() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [role, setRole] = useState("all");
  const [plan, setPlan] = useState("all");
  const [status, setStatus] = useState<AdminUserStatusFilter>("all");
  const [sortBy, setSortBy] = useState<AdminUserSortField>("createdAt");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkEmailSubject, setBulkEmailSubject] = useState("");
  const [bulkEmailBody, setBulkEmailBody] = useState("");
  const [bulkAction, setBulkAction] = useState<"ban" | "verify" | "delete" | "email">(
    "verify",
  );

  const query = useMemo(
    () => ({
      search: debouncedSearch,
      role,
      plan,
      status,
      sortBy,
      sortDirection,
      page,
      pageSize: PAGE_SIZE,
    }),
    [debouncedSearch, role, plan, status, sortBy, sortDirection, page],
  );

  const { data, isPending, refetch } = useAdminUsers(query);

  function applySearch() {
    setDebouncedSearch(search.trim());
    setPage(1);
  }

  function toggleAll(checked: boolean) {
    if (!data) return;
    setSelected(checked ? new Set(data.users.map((u) => u.id)) : new Set());
  }

  function toggleOne(id: string, checked: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  async function runBulk() {
    const userIds = [...selected];
    if (userIds.length === 0) {
      toast.error("Select at least one user.");
      return;
    }

    try {
      const result = await runAdminBulkAction(bulkAction, userIds, {
        emailSubject: bulkEmailSubject,
        emailBody: bulkEmailBody,
        banReason: "Bulk ban by admin",
      });
      toast.success(`Done: ${result.success} succeeded, ${result.failed} failed.`);
      setSelected(new Set());
      setBulkOpen(false);
      void refetch();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Bulk action failed.");
    }
  }

  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-clad-ink">
            Users
          </h1>
          <p className="mt-1 text-sm text-clad-ink-muted">
            Search, filter, and manage all platform accounts.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" asChild>
            <a href={adminUsersExportUrl(query, "csv")}>
              <DownloadSimple className="size-4" />
              Export CSV
            </a>
          </Button>
          <Button variant="secondary" size="sm" asChild>
            <a href={adminUsersExportUrl(query, "excel")}>
              <DownloadSimple className="size-4" />
              Export Excel
            </a>
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="space-y-4 border-b border-clad-border bg-clad-surface-2/40 p-4">
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <MagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-clad-ink-muted" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && applySearch()}
                placeholder="Search name or email..."
                className="pl-10"
              />
            </div>
            <Button onClick={applySearch}>Search</Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <Select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as AdminUserStatusFilter);
                setPage(1);
              }}
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="banned">Banned</option>
              <option value="deleted">Deleted</option>
              <option value="unverified">Unverified</option>
            </Select>
            <Select
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All roles</option>
              <option value="user">User</option>
              <option value="admin">Admin</option>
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
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as AdminUserSortField)}
            >
              <option value="createdAt">Sort: Joined</option>
              <option value="name">Sort: Name</option>
              <option value="email">Sort: Email</option>
              <option value="plan">Sort: Plan</option>
            </Select>
            <Select
              value={sortDirection}
              onChange={(e) => setSortDirection(e.target.value as "asc" | "desc")}
            >
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </Select>
          </div>

          {selected.size > 0 ? (
            <div className="flex flex-wrap items-center gap-2 rounded-clad-md border border-clad-accent/20 bg-clad-accent-subtle px-3 py-2">
              <span className="text-sm font-medium text-clad-accent">
                {selected.size} selected
              </span>
              <Button size="sm" variant="secondary" onClick={() => setBulkOpen(true)}>
                Bulk actions
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>
                Clear
              </Button>
            </div>
          ) : null}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-left text-sm">
            <thead className="border-b border-clad-border bg-clad-surface-2/30 text-xs uppercase tracking-wide text-clad-ink-muted">
              <tr>
                <th className="px-4 py-3">
                  <input
                    type="checkbox"
                    aria-label="Select all"
                    checked={
                      Boolean(data?.users.length) &&
                      selected.size === data?.users.length
                    }
                    onChange={(e) => toggleAll(e.target.checked)}
                  />
                </th>
                <th className="px-4 py-3 font-semibold">User</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Plan</th>
                <th className="px-4 py-3 font-semibold">Pages</th>
                <th className="px-4 py-3 font-semibold">Joined</th>
                <th className="px-4 py-3 font-semibold" />
              </tr>
            </thead>
            <tbody>
              {isPending ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-clad-ink-muted">
                    Loading users...
                  </td>
                </tr>
              ) : data?.users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-clad-ink-muted">
                    <UsersThree className="mx-auto mb-2 size-8 opacity-50" />
                    No users match your filters.
                  </td>
                </tr>
              ) : (
                data?.users.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-clad-border/70 transition-colors hover:bg-clad-surface-2/40"
                  >
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selected.has(user.id)}
                        onChange={(e) => toggleOne(user.id, e.target.checked)}
                        aria-label={`Select ${user.name}`}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-clad-ink">{user.name}</div>
                      <div className="text-xs text-clad-ink-muted">{user.email}</div>
                    </td>
                    <td className="px-4 py-3">
                      <UserStatusBadge
                        status={user.status}
                        emailVerified={user.emailVerified}
                        role={user.role}
                      />
                    </td>
                    <td className="px-4 py-3 capitalize">{user.plan}</td>
                    <td className="px-4 py-3">{user.profileCount}</td>
                    <td className="px-4 py-3 text-clad-ink-muted">
                      {formatShortDate(user.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/users/${user.id}`}
                        className="text-sm font-semibold text-clad-accent hover:underline"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-clad-border px-4 py-3">
          <p className="text-xs text-clad-ink-muted">
            {data ? `${data.total.toLocaleString()} users total` : "—"}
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

      {bulkOpen ? (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <button
            type="button"
            className="absolute inset-0 bg-clad-ink/40"
            aria-label="Close"
            onClick={() => setBulkOpen(false)}
          />
          <Card className="relative z-10 w-full max-w-lg space-y-4 p-6">
            <div className="flex items-center gap-2">
              <Funnel className="size-5 text-clad-accent" />
              <h2 className="font-display text-lg font-bold">Bulk actions</h2>
            </div>
            <Select
              value={bulkAction}
              onChange={(e) =>
                setBulkAction(e.target.value as typeof bulkAction)
              }
            >
              <option value="verify">Verify accounts</option>
              <option value="ban">Ban users</option>
              <option value="delete">Delete users</option>
              <option value="email">Send email</option>
            </Select>
            {bulkAction === "email" ? (
              <>
                <Input
                  placeholder="Email subject"
                  value={bulkEmailSubject}
                  onChange={(e) => setBulkEmailSubject(e.target.value)}
                />
                <textarea
                  className={cn(
                    "min-h-28 w-full rounded-clad-md border border-clad-border-strong bg-clad-surface px-4 py-3 text-sm",
                  )}
                  placeholder="Email body"
                  value={bulkEmailBody}
                  onChange={(e) => setBulkEmailBody(e.target.value)}
                />
              </>
            ) : null}
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setBulkOpen(false)}>
                Cancel
              </Button>
              <Button
                variant={bulkAction === "delete" ? "ghost" : "primary"}
                className={bulkAction === "delete" ? "bg-clad-error text-white hover:bg-clad-error/90" : undefined}
                onClick={() => void runBulk()}
              >
                Apply to {selected.size} users
              </Button>
            </div>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
