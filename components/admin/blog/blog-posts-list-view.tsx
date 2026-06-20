"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Article,
  CaretLeft,
  CaretRight,
  MagnifyingGlass,
  Plus,
  Sparkle,
  Star,
} from "@phosphor-icons/react";

import {
  BlogGenerateModal,
  type BlogGenerateApplyPayload,
} from "@/components/admin/blog/blog-generate-modal";
import { BlogStatusBadge } from "@/components/admin/blog/blog-status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type {
  AdminBlogSortField,
  AdminBlogStatusFilter,
} from "@/lib/admin/blog-types";
import { createAdminBlogPost } from "@/lib/api/admin-blog-client";
import { formatShortDate } from "@/lib/format/date";
import { useAdminBlogPosts } from "@/lib/hooks/use-admin-blog";
import toast from "react-hot-toast";

const PAGE_SIZE = 20;

export function BlogPostsListView() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState<AdminBlogStatusFilter>("all");
  const [sortBy, setSortBy] = useState<AdminBlogSortField>("updatedAt");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [generateOpen, setGenerateOpen] = useState(false);

  const query = useMemo(
    () => ({
      search: debouncedSearch,
      status,
      sortBy,
      sortDirection,
      page,
      pageSize: PAGE_SIZE,
    }),
    [debouncedSearch, status, sortBy, sortDirection, page],
  );

  const { data, isPending } = useAdminBlogPosts(query);
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  function applySearch() {
    setDebouncedSearch(search.trim());
    setPage(1);
  }

  async function handleApplyGenerated(payload: BlogGenerateApplyPayload) {
    const saved = await createAdminBlogPost({
      title: payload.title,
      slug: payload.slug,
      description: payload.description,
      content: payload.content,
      categoryId: payload.categoryId,
      tagIds: payload.tagIds,
      author: payload.author,
      featured: payload.featured,
      status: "draft",
      readingTime: payload.readingTime,
    });

    toast.success("Draft created from AI.");
    router.push(`/admin/blog/${saved.id}`);
  }

  return (
    <div className="space-y-6">
      <BlogGenerateModal
        open={generateOpen}
        onOpenChange={setGenerateOpen}
        onApply={handleApplyGenerated}
      />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-clad-ink">Blog</h1>
          <p className="mt-1 text-sm text-clad-ink-muted">
            Create, edit, and publish blog posts.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setGenerateOpen(true)}>
            <Sparkle className="size-4" weight="fill" />
            Generate with AI
          </Button>
          <Button asChild>
            <Link href="/admin/blog/new">
              <Plus className="size-4" />
              New post
            </Link>
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="space-y-4 border-b border-clad-border bg-clad-surface-2/40 p-4">
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <MagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-clad-ink-muted" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => event.key === "Enter" && applySearch()}
                placeholder="Search title, slug, author..."
                className="pl-10"
              />
            </div>
            <Button onClick={applySearch}>Search</Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <Select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as AdminBlogStatusFilter);
                setPage(1);
              }}
            >
              <option value="all">All posts</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="featured">Featured</option>
            </Select>
            <Select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as AdminBlogSortField)}
            >
              <option value="updatedAt">Sort: Updated</option>
              <option value="publishedAt">Sort: Published</option>
              <option value="createdAt">Sort: Created</option>
              <option value="title">Sort: Title</option>
            </Select>
            <Select
              value={sortDirection}
              onChange={(event) =>
                setSortDirection(event.target.value as "asc" | "desc")
              }
            >
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </Select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="border-b border-clad-border bg-clad-surface-2/30 text-xs uppercase tracking-wide text-clad-ink-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Post</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Published</th>
                <th className="px-4 py-3 font-semibold">Updated</th>
                <th className="px-4 py-3 font-semibold" />
              </tr>
            </thead>
            <tbody>
              {isPending ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-clad-ink-muted">
                    Loading posts...
                  </td>
                </tr>
              ) : data?.posts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-clad-ink-muted">
                    <Article className="mx-auto mb-2 size-8 opacity-50" />
                    No posts match your filters.
                  </td>
                </tr>
              ) : (
                data?.posts.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-clad-border/70 transition-colors hover:bg-clad-surface-2/40"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {item.featured ? (
                          <Star className="size-3.5 text-clad-accent" weight="fill" />
                        ) : null}
                        <div>
                          <div className="font-medium text-clad-ink">{item.title}</div>
                          <div className="text-xs text-clad-ink-muted">/blog/{item.slug}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-clad-ink-muted">{item.categoryName}</td>
                    <td className="px-4 py-3">
                      <BlogStatusBadge status={item.status} />
                    </td>
                    <td className="px-4 py-3 text-clad-ink-muted">
                      {item.publishedAt ? formatShortDate(item.publishedAt) : "—"}
                    </td>
                    <td className="px-4 py-3 text-clad-ink-muted">
                      {formatShortDate(item.updatedAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/admin/blog/${item.id}`}>Edit</Link>
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {data && data.total > PAGE_SIZE && (
          <div className="flex items-center justify-between border-t border-clad-border px-4 py-3">
            <p className="text-sm text-clad-ink-muted">
              Page {page} of {totalPages} · {data.total} posts
            </p>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                <CaretLeft className="size-4" />
                Previous
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
                <CaretRight className="size-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
