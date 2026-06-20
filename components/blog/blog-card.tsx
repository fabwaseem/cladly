import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import type { BlogPostSummary } from "@/lib/blog/types";
import { formatBlogDate } from "@/lib/blog/utils";
import { cn } from "@/lib/utils";

type BlogCardProps = {
  post: BlogPostSummary;
  className?: string;
  featured?: boolean;
};

export function BlogCard({ post, className, featured = false }: BlogCardProps) {
  return (
    <article className={cn("h-full", className)}>
      <Link href={`/blog/${post.slug}`} className="block h-full">
        <Card
          className={cn(
            "flex h-full flex-col transition-transform duration-250 hover:-translate-y-1",
            featured && "border-clad-accent/30 bg-clad-surface",
          )}
        >
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="neutral">{post.category}</Badge>
            {featured && <Badge variant="pro">Featured</Badge>}
          </div>
          <CardTitle className={cn("mt-4", featured && "text-xl md:text-2xl")}>
            {post.title}
          </CardTitle>
          <CardDescription className="line-clamp-3 flex-1">
            {post.description}
          </CardDescription>
          <p className="mt-4 font-mono text-xs text-clad-ink-muted">
            {formatBlogDate(post.publishedAt)} · {post.readingTime} min read
          </p>
        </Card>
      </Link>
    </article>
  );
}
