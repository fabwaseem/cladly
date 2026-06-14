import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
  active: "bg-clad-success/10 text-clad-success",
  trialing: "bg-clad-accent-subtle text-clad-accent",
  past_due: "bg-clad-warning/10 text-clad-warning",
  canceled: "bg-clad-surface-2 text-clad-ink-muted",
  incomplete: "bg-clad-error/10 text-clad-error",
};

export function SubscriptionStatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  const label = normalized.replace(/_/g, " ");

  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize",
        STATUS_STYLES[normalized] ?? "bg-clad-surface-2 text-clad-ink-muted",
      )}
    >
      {label}
    </span>
  );
}
