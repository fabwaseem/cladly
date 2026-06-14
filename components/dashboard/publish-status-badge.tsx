import { Badge } from "@/components/ui/badge";

type PublishStatusBadgeProps = {
  published: boolean;
};

export function PublishStatusBadge({ published }: PublishStatusBadgeProps) {
  const label = published ? "Published" : "Draft";

  return (
    <Badge
      variant={published ? "live" : "draft"}
      dot
      className="shrink-0 gap-0 px-1.5 py-1.5 sm:gap-1.5 sm:px-2 sm:py-0.5 text-[10px]"
      aria-label={label}
    >
      <span className="hidden sm:inline">{label}</span>
    </Badge>
  );
}
