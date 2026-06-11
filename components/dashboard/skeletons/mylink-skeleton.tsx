import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function LinkRowSkeleton() {
  return (
    <div className="flex items-center gap-3 rounded-clad-lg border border-clad-border bg-clad-surface p-3.5">
      <Skeleton className="h-5 w-5 shrink-0 rounded" />
      <Skeleton className="h-9 w-9 shrink-0 rounded-clad-md" />
      <div className="min-w-0 flex-1 space-y-1.5">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-3 w-48" />
      </div>
      <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
    </div>
  );
}

function PhonePreviewSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[390px]">
      <Skeleton className="aspect-[390/844] w-full rounded-[2.5rem]" />
    </div>
  );
}

export function MyLinkSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_400px]">
      <div className="min-w-0 space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Skeleton className="h-9 w-28" />
          <Skeleton className="h-10 w-full max-w-md rounded-full" />
        </div>

        <div className="flex items-center gap-4">
          <Skeleton className="h-16 w-16 shrink-0 rounded-full sm:h-[72px] sm:w-[72px]" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-6 w-40" />
            <div className="flex gap-1.5">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-8 w-8 rounded-full" />
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-2">
          <Skeleton className="h-6 w-24" />
          <div className="flex gap-2">
            <Skeleton className="h-9 w-24 rounded-full" />
            <Skeleton className="h-9 w-9 rounded-full" />
          </div>
        </div>

        <Skeleton className="h-11 w-full rounded-full" />

        <Skeleton className="h-12 w-full rounded-full" />

        <div className="space-y-3">
          <Skeleton className="h-4 w-16" />
          {Array.from({ length: 4 }).map((_, index) => (
            <LinkRowSkeleton key={index} />
          ))}
        </div>
      </div>

      <div className="hidden lg:block">
        <div className="sticky top-24">
          <PhonePreviewSkeleton />
        </div>
      </div>
    </div>
  );
}
