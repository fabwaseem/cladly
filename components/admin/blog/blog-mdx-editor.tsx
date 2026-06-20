"use client";

import dynamic from "next/dynamic";

export const BlogMdxEditor = dynamic(
  () =>
    import("@/components/admin/blog/blog-mdx-editor-inner").then(
      (mod) => mod.BlogMdxEditorInner,
    ),
  {
    ssr: false,
    loading: () => (
      <div
        className="flex min-h-[540px] items-center justify-center rounded-clad-md border border-clad-border bg-clad-surface-2 text-sm text-clad-ink-muted"
        aria-hidden
      >
        Loading editor…
      </div>
    ),
  },
);
