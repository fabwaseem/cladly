"use client";

import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react";

import { BlogPostFormView } from "@/components/admin/blog/blog-post-form-view";
import { BlogStatusBadge } from "@/components/admin/blog/blog-status-badge";
import { Button } from "@/components/ui/button";
import { useAdminBlogPost } from "@/lib/hooks/use-admin-blog";

export function BlogPostDetailView({ postId }: { postId: string }) {
  const { data, isPending, isError } = useAdminBlogPost(postId);

  if (isPending) {
    return <p className="text-sm text-clad-ink-muted">Loading post...</p>;
  }

  if (isError || !data) {
    return <p className="text-sm text-clad-error">Unable to load this post.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Button variant="ghost" size="sm" asChild className="mb-3 -ml-2">
            <Link href="/admin/blog">
              <ArrowLeft className="size-4" />
              Back to blog
            </Link>
          </Button>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl font-bold text-clad-ink">
              Edit post
            </h1>
            <BlogStatusBadge status={data.status} />
          </div>
          <p className="mt-1 text-sm text-clad-ink-muted">{data.title}</p>
        </div>
      </div>

      <BlogPostFormView post={data} />
    </div>
  );
}
