import { Badge } from "@/components/ui/badge";
import type { BlogPostStatus } from "@/lib/admin/blog-types";

export function BlogStatusBadge({ status }: { status: BlogPostStatus }) {
  if (status === "published") {
    return <Badge variant="live">Published</Badge>;
  }

  return <Badge variant="draft">Draft</Badge>;
}
