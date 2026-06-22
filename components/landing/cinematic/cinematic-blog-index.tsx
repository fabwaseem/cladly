"use client";

import Link from "next/link";

import { BlogSearch } from "@/components/blog/blog-search";
import type { BlogPostSummary } from "@/lib/blog/types";
import { cn } from "@/lib/utils";

import { CinematicBlogCard } from "./cinematic-blog-card";
import { MarketingPageHeader } from "./marketing-page-header";
import { Reveal } from "./ui/reveal";

type CinematicBlogIndexProps = {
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
    <Reveal ready delay={120} style="fade-up">
      <nav
        aria-label="Blog pagination"
        className="cinema-blog-pagination"
      >
        {currentPage > 1 && (
          <Link
            href={currentPage === 2 ? "/blog" : `/blog?page=${currentPage - 1}`}
            className="cinema-blog-pagination__btn"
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
              "cinema-blog-pagination__page",
              page === currentPage && "cinema-blog-pagination__page--active",
            )}
          >
            {page}
          </Link>
        ))}

        {currentPage < totalPages && (
          <Link
            href={`/blog?page=${currentPage + 1}`}
            className="cinema-blog-pagination__btn"
          >
            Next
          </Link>
        )}
      </nav>
    </Reveal>
  );
}

export function CinematicBlogIndex({
  posts,
  allPosts,
  featuredPosts,
  currentPage,
  totalPages,
}: CinematicBlogIndexProps) {
  const featured =
    currentPage === 1 && featuredPosts.length > 0 ? featuredPosts[0] : null;
  const gridPosts = featured
    ? posts.filter((post) => post.slug !== featured.slug)
    : posts;

  return (
    <section className="cinema-marketing-page">
      <div className="shell cinema-section__shell cinema-section__shell--tight">
        <MarketingPageHeader
          eyebrow="Cladly Blog"
          title="Link in bio tips & guides"
          lede="Comparisons, tutorials, and growth strategies for anyone who wants to get discovered and grow online."
        />

        <Reveal ready delay={280} style="fade-up">
          <div className="cinema-marketing-page__search">
            <BlogSearch posts={allPosts} className="cinema-blog-search" />
          </div>
        </Reveal>

        {featured ? (
          <div className="cinema-marketing-page__featured">
            <CinematicBlogCard post={featured} featured delay={320} />
          </div>
        ) : null}

        <div className="cinema-blog-grid">
          {gridPosts.map((post, index) => (
            <CinematicBlogCard
              key={post.slug}
              post={post}
              delay={360 + index * 60}
            />
          ))}
        </div>

        {posts.length === 0 ? (
          <Reveal ready delay={200} style="fade">
            <p className="cinema-marketing-page__empty">No posts yet. Check back soon.</p>
          </Reveal>
        ) : null}

        <Pagination currentPage={currentPage} totalPages={totalPages} />
      </div>
    </section>
  );
}
