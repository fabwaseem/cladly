import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function SettingsCardSkeleton({ rows = 2 }: { rows?: number }) {
  return (
    <Card className="p-6">
      <div className="mb-5 flex items-start gap-4">
        <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-4 w-52" />
        </div>
      </div>
      <div className="space-y-4">
        {Array.from({ length: rows }).map((_, index) => (
          <div key={index} className="space-y-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-10 w-full rounded-clad-md" />
          </div>
        ))}
      </div>
    </Card>
  );
}

export function SettingsSkeleton() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-5">
      <Skeleton className="h-9 w-32" />

      <SettingsCardSkeleton rows={2} />

      <Card className="p-6">
        <div className="mb-5 flex items-start gap-4">
          <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-4 w-48" />
          </div>
        </div>
        <Skeleton className="h-20 w-full rounded-clad-md" />
        <div className="mt-4 flex flex-wrap gap-3">
          <Skeleton className="h-9 w-28 rounded-full" />
          <Skeleton className="h-9 w-28 rounded-full" />
        </div>
      </Card>

      <Card className="p-6">
        <div className="mb-5 flex items-start gap-4">
          <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-4 w-44" />
          </div>
        </div>
        <div className="space-y-3">
          <Skeleton className="h-10 w-full rounded-full" />
          <Skeleton className="h-10 w-full rounded-full" />
        </div>
      </Card>
    </div>
  );
}
