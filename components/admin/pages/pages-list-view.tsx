"use client";

import {
  CaretLeft,
  CaretRight,
  FileText,
  MagnifyingGlass,
  Star,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { PageStatusBadge } from "@/components/admin/pages/page-status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type {
  AdminPageSortField,
  AdminPageStatusFilter,
} from "@/lib/admin/page-types";
import { formatShortDate } from "@/lib/format/date";
import { useAdminPages } from "@/lib/hooks/use-admin-pages";

const PAGE_SIZE = 20;

export function PagesListView() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState<AdminPageStatusFilter>("all");
  const [sortBy, setSortBy] = useState<AdminPageSortField>("createdAt");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);

  const query = useMemo(
    () => ({
      search: debouncedSearch,
      status,
      sortBy,
      sortDirection,
      page,
      pageSize: PAGE_SIZE,
    }),
    [debouncedSearch, status, sortBy, sortDirection, page],
  );

  const { data, isPending } = useAdminPages(query);
  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;

  function applySearch() {
    setDebouncedSearch(search.trim());
    setPage(1);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-clad-ink">
          Bio pages
        </h1>
        <p className="mt-1 text-sm text-clad-ink-muted">
          View, moderate, and analyze every page on the platform.
        </p>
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
                placeholder="Search username, name, or owner email..."
                className="pl-10"
              />
            </div>
            <Button onClick={applySearch}>Search</Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as AdminPageStatusFilter);
                setPage(1);
              }}
            >
              <option value="all">All pages</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="disabled">Disabled</option>
              <option value="featured">Featured</option>
            </Select>
            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as AdminPageSortField)}
            >
              <option value="createdAt">Sort: Created</option>
              <option value="updatedAt">Sort: Updated</option>
              <option value="views">Sort: Views</option>
              <option value="username">Sort: Username</option>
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
                <th className="px-4 py-3 font-semibold">Page</th>
                <th className="px-4 py-3 font-semibold">Owner</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Views</th>
                <th className="px-4 py-3 font-semibold">Clicks</th>
                <th className="px-4 py-3 font-semibold">Blocks</th>
                <th className="px-4 py-3 font-semibold">Created</th>
                <th className="px-4 py-3 font-semibold" />
              </tr>
            </thead>
            <tbody>
              {isPending ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-clad-ink-muted">
                    Loading pages...
                  </td>
                </tr>
              ) : data?.pages.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-clad-ink-muted">
                    <FileText className="mx-auto mb-2 size-8 opacity-50" />
                    No pages match your filters.
                  </td>
                </tr>
              ) : (
                data?.pages.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-clad-border/70 transition-colors hover:bg-clad-surface-2/40"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {item.featured ? (
                          <Star className="size-3.5 text-clad-accent" weight="fill" />
                        ) : null}
                        <div>
                          <div className="font-medium text-clad-ink">
                            {item.displayName ?? item.username}
                          </div>
                          <div className="text-xs text-clad-ink-muted">/{item.username}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-clad-ink">{item.userName}</div>
                      <div className="text-xs text-clad-ink-muted">{item.userEmail}</div>
                    </td>
                    <td className="px-4 py-3">
                      <PageStatusBadge
                        published={item.published}
                        adminDisabled={item.adminDisabled}
                        featured={item.featured}
                      />
                    </td>
                    <td className="px-4 py-3">{item.views.toLocaleString()}</td>
                    <td className="px-4 py-3">{item.clickCount.toLocaleString()}</td>
                    <td className="px-4 py-3">{item.blockCount}</td>
                    <td className="px-4 py-3 text-clad-ink-muted">
                      {formatShortDate(item.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/pages/${item.id}`}
                        className="text-sm font-semibold text-clad-accent hover:underline"
                      >
                        Manage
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
            {data ? `${data.total.toLocaleString()} pages total` : "—"}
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
    </div>
  );
}
