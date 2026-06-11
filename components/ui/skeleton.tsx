import { cn } from "@/lib/utils";

type SkeletonProps = React.HTMLAttributes<HTMLDivElement>;

export function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-clad-sm bg-clad-surface-2",
        className,
      )}
      aria-hidden
      {...props}
    />
  );
}
