import { StatCardSkeleton } from "@/components/dashboard/skeletons/stat-card-skeleton";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const CHART_BAR_HEIGHTS = [38, 52, 44, 68, 58, 76, 64, 82, 70, 88, 74, 92];

function BarChartSkeleton({ height = "h-44" }: { height?: string }) {
  return (
    <div>
      <div className={`flex ${height} items-end gap-1.5 sm:gap-2.5`}>
        {CHART_BAR_HEIGHTS.map((pct, index) => (
          <Skeleton
            key={index}
            className="flex-1 rounded-t-md"
            style={{ height: `${pct}%` }}
          />
        ))}
      </div>
      <div className="mt-2 flex gap-1.5 sm:gap-2.5">
        {CHART_BAR_HEIGHTS.map((_, index) => (
          <Skeleton key={index} className="mx-auto h-2.5 flex-1 max-w-6" />
        ))}
      </div>
    </div>
  );
}

function ShareRowSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-5">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index}>
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-4 rounded-sm" />
              <Skeleton className="h-4 w-20" />
            </div>
            <Skeleton className="h-3 w-8" />
          </div>
          <Skeleton className="h-2 w-full rounded-full" />
        </div>
      ))}
    </div>
  );
}

function SubscriberRowSkeleton() {
  return (
    <div className="flex items-center gap-3 py-3">
      <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
      <div className="min-w-0 flex-1 space-y-1.5">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-3 w-44" />
      </div>
      <Skeleton className="hidden h-5 w-16 rounded-full sm:block" />
      <Skeleton className="h-3 w-14" />
    </div>
  );
}

export function AudienceSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <StatCardSkeleton key={index} />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="mb-6 flex items-start justify-between gap-3">
            <div className="space-y-2">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-56" />
            </div>
            <Skeleton className="h-6 w-24 rounded-full" />
          </div>
          <BarChartSkeleton />
        </Card>

        <Card className="p-6">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="mt-2 h-4 w-48" />
          <div className="mt-6">
            <ShareRowSkeleton count={3} />
          </div>
          <Skeleton className="mt-8 h-16 w-full rounded-clad-md" />
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="mb-5 space-y-2">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-4 w-52" />
          </div>
          <div className="divide-y divide-clad-border">
            {Array.from({ length: 6 }).map((_, index) => (
              <SubscriberRowSkeleton key={index} />
            ))}
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="p-6">
            <Skeleton className="h-5 w-28" />
            <div className="mt-5">
              <ShareRowSkeleton count={5} />
            </div>
          </Card>

          <Card className="p-6">
            <Skeleton className="h-5 w-32" />
            <div className="mt-5">
              <ShareRowSkeleton count={4} />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
