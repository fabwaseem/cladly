"use client";

import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react";

import { BlogPostFormView } from "@/components/admin/blog/blog-post-form-view";
import { Button } from "@/components/ui/button";

export default function AdminBlogNewPage() {
  return (
    <div className="space-y-6">
      <div>
        <Button variant="ghost" size="sm" asChild className="mb-3 -ml-2">
          <Link href="/admin/blog">
            <ArrowLeft className="size-4" />
            Back to blog
          </Link>
        </Button>
        <h1 className="font-display text-2xl font-bold text-clad-ink">New post</h1>
        <p className="mt-1 text-sm text-clad-ink-muted">
          Create a new blog post in MDX format.
        </p>
      </div>
      <BlogPostFormView />
    </div>
  );
}
