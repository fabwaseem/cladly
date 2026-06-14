"use client";

import {
  ArrowLeft,
  ArrowSquareOut,
  Copy,
  Eye,
  PencilSimple,
  Prohibit,
  Star,
  Trash,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { AdminLineChart } from "@/components/admin/charts/admin-line-chart";
import { AdminKpiItem, AdminKpiPanel } from "@/components/admin/admin-kpi-panel";
import { PageStatusBadge } from "@/components/admin/pages/page-status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import type { AdminPageAction } from "@/lib/admin/page-types";
import {
  openPageEditor,
  runAdminPageAction,
} from "@/lib/api/admin-pages-client";
import { formatShortDate } from "@/lib/format/date";
import { useAdminPage, useAdminPageAnalytics } from "@/lib/hooks/use-admin-pages";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

const RANGES = [
  { label: "7 days", days: 7 },
  { label: "30 days", days: 30 },
  { label: "90 days", days: 90 },
  { label: "All time", days: 365 },
] as const;

type PageDetailViewProps = {
  pageId: string;
};

export function PageDetailView({ pageId }: PageDetailViewProps) {
  const router = useRouter();
  const [range, setRange] = useState(30);
  const [acting, setActing] = useState<AdminPageAction | null>(null);
  const [openingEditor, setOpeningEditor] = useState(false);

  const { data: page, isPending, refetch } = useAdminPage(pageId);
  const { data: analytics, isPending: analyticsPending } = useAdminPageAnalytics(
    pageId,
    range,
  );

  async function runAction(action: AdminPageAction) {
    if (action === "delete" && !window.confirm("Delete this page permanently?")) {
      return;
    }

    setActing(action);
    try {
      const result = await runAdminPageAction(pageId, action);

      if (action === "delete") {
        toast.success("Page deleted.");
        router.push("/admin/pages");
        return;
      }

      if (action === "clone" && result.result?.username) {
        toast.success(`Cloned as /${result.result.username}`);
      } else {
        toast.success("Updated.");
      }

      void refetch();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Action failed.");
    } finally {
      setActing(null);
    }
  }

  async function handleEdit() {
    if (!page) return;
    setOpeningEditor(true);
    try {
      await openPageEditor(page.userId, page.id);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not open editor.");
      setOpeningEditor(false);
    }
  }

  if (isPending) {
    return (
      <Card className="p-8 text-center text-sm text-clad-ink-muted">Loading page...</Card>
    );
  }

  if (!page) {
    return (
      <Card className="border-clad-error/20 bg-clad-error/5 p-6 text-sm text-clad-error">
        Page not found.
      </Card>
    );
  }

  const viewChart = analytics?.daily.map((point) => ({
    date: point.date,
    value: point.views,
  }));
  const clickChart = analytics?.daily.map((point) => ({
    date: point.date,
    value: point.clicks,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <Link
            href="/admin/pages"
            className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-clad-ink-muted hover:text-clad-accent"
          >
            <ArrowLeft className="size-4" />
            All pages
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl font-bold tracking-tight text-clad-ink">
              {page.displayName ?? page.username}
            </h1>
            <PageStatusBadge
              published={page.published}
              adminDisabled={page.adminDisabled}
              featured={page.featured}
            />
          </div>
          <p className="mt-1 text-sm text-clad-ink-muted">
            /{page.username} · owned by{" "}
            <Link href={`/admin/users/${page.userId}`} className="text-clad-accent hover:underline">
              {page.userName}
            </Link>
          </p>
          {page.bio ? (
            <p className="mt-2 max-w-2xl text-sm text-clad-ink-muted">{page.bio}</p>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" asChild>
            <a href={`/${page.username}`} target="_blank" rel="noreferrer">
              <Eye className="size-4" />
              View page
              <ArrowSquareOut className="size-3.5 opacity-60" />
            </a>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={Boolean(acting) || openingEditor}
            onClick={() => void handleEdit()}
          >
            <PencilSimple className="size-4" />
            Edit page
          </Button>
          {page.adminDisabled ? (
            <Button
              size="sm"
              disabled={Boolean(acting)}
              onClick={() => void runAction("enable")}
            >
              Enable
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              disabled={Boolean(acting)}
              onClick={() => void runAction("disable")}
            >
              <Prohibit className="size-4" />
              Disable
            </Button>
          )}
          {page.featured ? (
            <Button
              variant="secondary"
              size="sm"
              disabled={Boolean(acting)}
              onClick={() => void runAction("unfeature")}
            >
              Unfeature
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              disabled={Boolean(acting)}
              onClick={() => void runAction("feature")}
            >
              <Star className="size-4" />
              Feature
            </Button>
          )}
          <Button
            variant="secondary"
            size="sm"
            disabled={Boolean(acting)}
            onClick={() => void runAction("clone")}
          >
            <Copy className="size-4" />
            Clone
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-clad-error hover:bg-clad-error/10 hover:text-clad-error"
            disabled={Boolean(acting)}
            onClick={() => void runAction("delete")}
          >
            <Trash className="size-4" />
            Delete
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-clad-ink-muted">Lifetime views</p>
          <p className="mt-1 font-display text-2xl font-bold">{page.views.toLocaleString()}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-clad-ink-muted">Total clicks</p>
          <p className="mt-1 font-display text-2xl font-bold">
            {page.clickCount.toLocaleString()}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-clad-ink-muted">Blocks</p>
          <p className="mt-1 font-display text-2xl font-bold">{page.blockCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-clad-ink-muted">Skin</p>
          <p className="mt-1 truncate font-display text-lg font-bold">{page.skinId}</p>
        </Card>
      </div>

      <div className="flex flex-wrap gap-2">
        {RANGES.map((option) => (
          <button
            key={option.days}
            type="button"
            onClick={() => setRange(option.days)}
            className={cn(
              "rounded-clad-full border px-3.5 py-1.5 text-xs font-semibold transition-all",
              range === option.days
                ? "border-clad-accent/30 bg-clad-accent-subtle text-clad-accent"
                : "border-clad-border-strong text-clad-ink-muted hover:text-clad-ink",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      {analyticsPending || !analytics ? (
        <Card className="p-8 text-center text-sm text-clad-ink-muted">
          Loading analytics...
        </Card>
      ) : (
        <>
          <AdminKpiPanel title="Performance" description={`Last ${range} days`}>
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
              <AdminKpiItem label="Views" kpi={analytics.views} />
              <AdminKpiItem label="Clicks" kpi={analytics.clicks} />
              <AdminKpiItem
                label="CTR"
                kpi={{
                  value: `${analytics.ctr.value}%`,
                  change: analytics.ctr.change,
                }}
              />
              <AdminKpiItem
                label="Social clicks"
                kpi={{
                  value: analytics.totalSocialClicks.toLocaleString(),
                  change: null,
                }}
              />
            </div>
          </AdminKpiPanel>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="overflow-hidden p-0">
              <div className="border-b border-clad-border px-5 py-4">
                <CardTitle className="text-base">Views over time</CardTitle>
              </div>
              <div className="p-5">
                <AdminLineChart data={viewChart ?? []} color="var(--clad-accent)" />
              </div>
            </Card>
            <Card className="overflow-hidden p-0">
              <div className="border-b border-clad-border px-5 py-4">
                <CardTitle className="text-base">Clicks over time</CardTitle>
              </div>
              <div className="p-5">
                <AdminLineChart data={clickChart ?? []} color="var(--clad-success)" />
              </div>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="overflow-hidden p-0">
              <div className="border-b border-clad-border px-5 py-4">
                <CardTitle className="text-base">Link performance</CardTitle>
                <CardDescription className="mt-0.5 text-xs">
                  Top clicked links in period
                </CardDescription>
              </div>
              <div className="divide-y divide-clad-border/70">
                {analytics.topLinks.length === 0 ? (
                  <p className="px-5 py-8 text-center text-sm text-clad-ink-muted">
                    No link clicks yet.
                  </p>
                ) : (
                  analytics.topLinks.map((link) => (
                    <div
                      key={`${link.blockId}-${link.title}`}
                      className="flex items-center justify-between gap-3 px-5 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-clad-ink">{link.title}</p>
                        <p className="truncate text-xs capitalize text-clad-ink-muted">
                          {link.platform}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-semibold">{link.clicks}</p>
                        <p className="text-xs text-clad-ink-muted">{link.share}%</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>

            <Card className="overflow-hidden p-0">
              <div className="border-b border-clad-border px-5 py-4">
                <CardTitle className="text-base">Social clicks</CardTitle>
                <CardDescription className="mt-0.5 text-xs">
                  Clicks on social platform links
                </CardDescription>
              </div>
              <div className="divide-y divide-clad-border/70">
                {analytics.socialClicks.length === 0 ? (
                  <p className="px-5 py-8 text-center text-sm text-clad-ink-muted">
                    No social clicks in this period.
                  </p>
                ) : (
                  analytics.socialClicks.map((item) => (
                    <div
                      key={item.platform}
                      className="flex items-center justify-between gap-3 px-5 py-3"
                    >
                      <p className="font-medium capitalize text-clad-ink">
                        {item.platform}
                      </p>
                      <div className="text-right">
                        <p className="font-semibold">{item.clicks}</p>
                        <p className="text-xs text-clad-ink-muted">{item.share}%</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>

          <Card className="overflow-hidden p-0">
            <div className="border-b border-clad-border px-5 py-4">
              <CardTitle className="text-base">Recent activity</CardTitle>
            </div>
            <div className="divide-y divide-clad-border/70">
              {analytics.activity.length === 0 ? (
                <p className="px-5 py-8 text-center text-sm text-clad-ink-muted">
                  No recent activity.
                </p>
              ) : (
                analytics.activity.map((item, index) => (
                  <div
                    key={`${item.type}-${item.at}-${index}`}
                    className="flex items-center justify-between gap-3 px-5 py-3 text-sm"
                  >
                    <div>
                      <span className="font-medium capitalize text-clad-ink">
                        {item.type}
                      </span>
                      <span className="text-clad-ink-muted"> · {item.detail}</span>
                    </div>
                    <span className="shrink-0 text-xs text-clad-ink-muted">
                      {formatShortDate(item.at)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </Card>
        </>
      )}

      <Card className="p-5 text-sm text-clad-ink-muted">
        <p>
          Created {formatShortDate(page.createdAt)} · Updated {formatShortDate(page.updatedAt)}
        </p>
        {page.adminDisabledAt ? (
          <p className="mt-1">Disabled {formatShortDate(page.adminDisabledAt)}</p>
        ) : null}
        {page.featuredAt ? (
          <p className="mt-1">Featured {formatShortDate(page.featuredAt)}</p>
        ) : null}
      </Card>
    </div>
  );
}
