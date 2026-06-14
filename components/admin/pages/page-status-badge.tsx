import { cn } from "@/lib/utils";

type PageStatusBadgeProps = {
  published: boolean;
  adminDisabled: boolean;
  featured: boolean;
};

export function PageStatusBadge({
  published,
  adminDisabled,
  featured,
}: PageStatusBadgeProps) {
  if (adminDisabled) {
    return (
      <span className="inline-flex rounded-full bg-clad-error/10 px-2 py-0.5 text-[11px] font-semibold text-clad-error">
        Disabled
      </span>
    );
  }

  if (featured) {
    return (
      <span className="inline-flex rounded-full bg-clad-accent-subtle px-2 py-0.5 text-[11px] font-semibold text-clad-accent">
        Featured
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold",
        published
          ? "bg-clad-success/10 text-clad-success"
          : "bg-clad-surface-2 text-clad-ink-muted",
      )}
    >
      {published ? "Published" : "Draft"}
    </span>
  );
}
