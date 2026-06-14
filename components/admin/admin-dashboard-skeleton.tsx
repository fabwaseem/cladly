import { Card } from "@/components/ui/card";

export function AdminDashboardSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="h-9 w-48 rounded-clad-md bg-clad-surface-2" />
          <div className="h-4 w-80 max-w-full rounded-clad-md bg-clad-surface-2" />
        </div>
        <div className="h-10 w-64 rounded-clad-full bg-clad-surface-2" />
      </div>

      <div className="h-36 rounded-clad-lg bg-clad-surface-2" />

      <div className="grid gap-5 xl:grid-cols-2">
        <Card className="h-56 p-0">
          <div className="h-14 border-b border-clad-border bg-clad-surface-2/50" />
          <div className="grid grid-cols-2 gap-4 p-5">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="space-y-2">
                <div className="h-3 w-20 rounded bg-clad-surface-2" />
                <div className="h-8 w-16 rounded bg-clad-surface-2" />
              </div>
            ))}
          </div>
        </Card>
        <Card className="h-56 p-0">
          <div className="h-14 border-b border-clad-border bg-clad-surface-2/50" />
          <div className="grid grid-cols-2 gap-4 p-5">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="space-y-2">
                <div className="h-3 w-20 rounded bg-clad-surface-2" />
                <div className="h-8 w-16 rounded bg-clad-surface-2" />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        {Array.from({ length: 8 }).map((_, index) => (
          <Card key={index} className="h-72 p-0">
            <div className="h-14 border-b border-clad-border bg-clad-surface-2/50" />
            <div className="p-5">
              <div className="h-52 rounded-clad-md bg-clad-surface-2" />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
