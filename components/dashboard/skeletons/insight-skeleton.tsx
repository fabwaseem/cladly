import { StatCardSkeleton } from "@/components/dashboard/skeletons/stat-card-skeleton";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const TRAFFIC_BAR_HEIGHTS = [
  42, 55, 38, 72, 64, 88, 70, 78, 95, 82, 68, 90, 76, 58,
];

function TrafficChartSkeleton() {
  return (
    <div>
      <div className="flex h-48 items-end gap-px sm:gap-1">
        {TRAFFIC_BAR_HEIGHTS.map((pct, index) => (
          <Skeleton
            key={index}
            className="flex-1 rounded-t-sm"
            style={{ height: `${pct}%` }}
          />
        ))}
      </div>
      <div className="mt-2 flex gap-px sm:gap-1">
        {TRAFFIC_BAR_HEIGHTS.map((_, index) => (
          <Skeleton key={index} className="mx-auto h-2 flex-1 max-w-4" />
        ))}
      </div>
      <div className="mt-4 flex items-center gap-5">
        <Skeleton className="h-3 w-14" />
        <Skeleton className="h-3 w-14" />
      </div>
    </div>
  );
}

function PeakHoursSkeleton() {
  const heights = [28, 14, 22, 48, 64, 72, 92, 100];
  return (
    <div>
      <div className="flex h-28 items-end gap-1.5">
        {heights.map((pct, index) => (
          <Skeleton
            key={index}
            className="flex-1 rounded-t-md"
            style={{ height: `${pct}%` }}
          />
        ))}
      </div>
      <div className="mt-2 flex gap-1.5">
        {heights.map((_, index) => (
          <Skeleton key={index} className="mx-auto h-2 flex-1 max-w-6" />
        ))}
      </div>
    </div>
  );
}

function TopLinkRowSkeleton() {
  return (
    <div className="flex items-center gap-3">
      <Skeleton className="h-4 w-5 shrink-0" />
      <Skeleton className="h-9 w-9 shrink-0 rounded-clad-md" />
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-3 w-16" />
        </div>
        <Skeleton className="h-2 w-full rounded-full" />
      </div>
      <Skeleton className="hidden h-3 w-8 sm:block" />
    </div>
  );
}

function ReferrerRowSkeleton() {
  return (
    <div className="flex items-center justify-between gap-3 rounded-clad-md border border-clad-border bg-clad-surface-2/60 px-3.5 py-2.5">
      <div className="flex items-center gap-2">
        <Skeleton className="h-3.5 w-3.5 rounded-sm" />
        <Skeleton className="h-4 w-28" />
      </div>
      <Skeleton className="h-3 w-10" />
    </div>
  );
}

function ActivityRowSkeleton() {
  return (
    <div className="flex items-center gap-3 py-3">
      <Skeleton className="h-2 w-2 shrink-0 rounded-full" />
      <Skeleton className="h-4 min-w-0 flex-1" />
      <Skeleton className="hidden h-3 w-20 sm:block" />
      <Skeleton className="h-3 w-14" />
    </div>
  );
}

export function InsightSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <StatCardSkeleton key={index} />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="mb-6 space-y-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-52" />
          </div>
          <TrafficChartSkeleton />
        </Card>

        <Card className="p-6">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="mt-2 h-4 w-48" />
          <div className="mt-6">
            <PeakHoursSkeleton />
          </div>
          <Skeleton className="mt-6 h-16 w-full rounded-clad-md" />
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="mb-5 space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-56" />
          </div>
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <TopLinkRowSkeleton key={index} />
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="mt-2 h-4 w-44" />
          <div className="mt-5 space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <ReferrerRowSkeleton key={index} />
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <div className="mb-5 space-y-2">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-56" />
        </div>
        <div className="divide-y divide-clad-border">
          {Array.from({ length: 6 }).map((_, index) => (
            <ActivityRowSkeleton key={index} />
          ))}
        </div>
      </Card>
    </div>
  );
}
