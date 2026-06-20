import Link from "next/link";

import { BlogCard } from "@/components/blog/blog-card";
import { Container } from "@/components/ui/container";
import type { BlogPostSummary } from "@/lib/blog/types";

type CategoryPageProps = {
  categoryName: string;
  posts: BlogPostSummary[];
};

export function CategoryPage({ categoryName, posts }: CategoryPageProps) {
  return (
    <Container className="py-12 md:py-16">
      <header className="max-w-2xl">
        <Link
          href="/blog"
          className="font-mono text-xs uppercase tracking-widest text-clad-copper transition-colors hover:text-clad-accent"
        >
          ← Back to blog
        </Link>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-clad-ink md:text-4xl">
          {categoryName}
        </h1>
        <p className="mt-4 text-base text-clad-ink-muted">
          {posts.length} {posts.length === 1 ? "article" : "articles"} in this
          category.
        </p>
      </header>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <BlogCard key={post.slug} post={post} />
        ))}
      </div>

      {posts.length === 0 && (
        <p className="mt-10 text-center text-clad-ink-muted">
          No posts in this category yet.
        </p>
      )}
    </Container>
  );
}
