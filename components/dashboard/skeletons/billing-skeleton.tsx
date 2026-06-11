import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function PlanCardSkeleton({ highlighted = false }: { highlighted?: boolean }) {
  return (
    <Card
      className={`flex flex-col p-6${highlighted ? " ring-2 ring-clad-accent/20" : ""}`}
    >
      <div className="flex items-center justify-between gap-2">
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-5 w-16 rounded-full" />
      </div>
      <Skeleton className="mt-3 h-9 w-24" />
      <Skeleton className="mt-2 h-4 w-full max-w-[200px]" />
      <div className="mt-5 flex-1 space-y-2.5">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-4 w-full" />
        ))}
      </div>
      <Skeleton className="mt-6 h-9 w-full rounded-full" />
    </Card>
  );
}

function InvoiceRowSkeleton() {
  return (
    <div className="flex items-center gap-3 py-3">
      <div className="min-w-0 flex-1 space-y-1.5">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-3 w-24" />
      </div>
      <Skeleton className="h-4 w-12" />
      <Skeleton className="h-5 w-12 rounded-full" />
      <Skeleton className="h-7 w-7 rounded-full" />
    </div>
  );
}

export function BillingSkeleton() {
  return (
    <div className="space-y-6">
      <div>
        <Skeleton className="h-9 w-28" />
        <Skeleton className="mt-2 h-4 w-64" />
      </div>

      <Card className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-4 w-56" />
            </div>
          </div>
          <Skeleton className="h-9 w-28 rounded-full" />
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="rounded-clad-md border border-clad-border bg-clad-surface-2/60 p-4"
            >
              <Skeleton className="h-4 w-20" />
              <Skeleton className="mt-3 h-2 w-full rounded-full" />
            </div>
          ))}
        </div>
      </Card>

      <div>
        <Skeleton className="mb-4 h-6 w-16" />
        <div className="grid gap-4 md:grid-cols-3">
          <PlanCardSkeleton />
          <PlanCardSkeleton highlighted />
          <PlanCardSkeleton />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-6">
          <div className="mb-5 flex items-start gap-4">
            <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-48" />
            </div>
          </div>
          <Skeleton className="h-40 w-full rounded-clad-md" />
        </Card>

        <Card className="p-6">
          <div className="mb-5 flex items-start gap-4">
            <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-4 w-44" />
            </div>
          </div>
          <div className="divide-y divide-clad-border">
            {Array.from({ length: 3 }).map((_, index) => (
              <InvoiceRowSkeleton key={index} />
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
