import Link from "next/link";

import { BlogCard } from "@/components/blog/blog-card";
import { BlogSearch } from "@/components/blog/blog-search";
import { Container } from "@/components/ui/container";
import type { BlogPostSummary } from "@/lib/blog/types";
import { cn } from "@/lib/utils";

type BlogIndexProps = {
  posts: BlogPostSummary[];
  allPosts: BlogPostSummary[];
  featuredPosts: BlogPostSummary[];
  currentPage: number;
  totalPages: number;
};

function Pagination({
  currentPage,
  totalPages,
}: {
  currentPage: number;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav
      aria-label="Blog pagination"
      className="mt-12 flex flex-wrap items-center justify-center gap-2"
    >
      {currentPage > 1 && (
        <Link
          href={currentPage === 2 ? "/blog" : `/blog?page=${currentPage - 1}`}
          className="rounded-clad-md border border-clad-border px-4 py-2 text-sm font-medium text-clad-ink-muted transition-colors hover:border-clad-accent hover:text-clad-accent"
        >
          Previous
        </Link>
      )}

      {pages.map((page) => (
        <Link
          key={page}
          href={page === 1 ? "/blog" : `/blog?page=${page}`}
          aria-current={page === currentPage ? "page" : undefined}
          className={cn(
            "min-w-10 rounded-clad-md border px-3 py-2 text-center text-sm font-medium transition-colors",
            page === currentPage
              ? "border-clad-accent bg-clad-accent-subtle text-clad-accent"
              : "border-clad-border text-clad-ink-muted hover:border-clad-accent hover:text-clad-accent",
          )}
        >
          {page}
        </Link>
      ))}

      {currentPage < totalPages && (
        <Link
          href={`/blog?page=${currentPage + 1}`}
          className="rounded-clad-md border border-clad-border px-4 py-2 text-sm font-medium text-clad-ink-muted transition-colors hover:border-clad-accent hover:text-clad-accent"
        >
          Next
        </Link>
      )}
    </nav>
  );
}

export function BlogIndex({
  posts,
  allPosts,
  featuredPosts,
  currentPage,
  totalPages,
}: BlogIndexProps) {
  const featured =
    currentPage === 1 && featuredPosts.length > 0 ? featuredPosts[0] : null;
  const gridPosts = featured
    ? posts.filter((post) => post.slug !== featured.slug)
    : posts;

  return (
    <Container className="py-12 md:py-16">
      <header className="max-w-2xl">
        <p className="font-mono text-xs uppercase tracking-widest text-clad-copper">
          Cladly Blog
        </p>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-clad-ink md:text-4xl">
          Link in bio tips & guides
        </h1>
        <p className="mt-4 text-base leading-relaxed text-clad-ink-muted">
          Comparisons, tutorials, and growth strategies for creators,
          freelancers, and professionals building their audience online.
        </p>
      </header>

      <div className="mt-10">
        <BlogSearch posts={allPosts} />
      </div>

      {featured && (
        <div className="mt-10">
          <BlogCard post={featured} featured />
        </div>
      )}

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {gridPosts.map((post) => (
          <BlogCard key={post.slug} post={post} />
        ))}
      </div>

      {posts.length === 0 && (
        <p className="mt-10 text-center text-clad-ink-muted">
          No posts yet. Check back soon.
        </p>
      )}

      <Pagination currentPage={currentPage} totalPages={totalPages} />
    </Container>
  );
}
