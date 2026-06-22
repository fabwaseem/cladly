"use client";

import Link from "next/link";

import type { BlogPostSummary } from "@/lib/blog/types";

import { CinematicBlogCard } from "./cinematic-blog-card";
import { MarketingPageHeader } from "./marketing-page-header";
import { Reveal } from "./ui/reveal";

type CinematicCategoryPageProps = {
  categoryName: string;
  posts: BlogPostSummary[];
};

export function CinematicCategoryPage({
  categoryName,
  posts,
}: CinematicCategoryPageProps) {
  return (
    <section className="cinema-marketing-page">
      <div className="shell cinema-section__shell cinema-section__shell--tight">
        <Reveal ready style="fade-up">
          <Link href="/blog" className="cinema-marketing-page__back">
            ← Back to blog
          </Link>
        </Reveal>

        <MarketingPageHeader
          eyebrow="Category"
          title={categoryName}
          meta={`${posts.length} ${posts.length === 1 ? "article" : "articles"} in this category.`}
        />

        <div className="cinema-blog-grid">
          {posts.map((post, index) => (
            <CinematicBlogCard key={post.slug} post={post} delay={280 + index * 60} />
          ))}
        </div>

        {posts.length === 0 ? (
          <Reveal ready delay={200} style="fade">
            <p className="cinema-marketing-page__empty">
              No posts in this category yet.
            </p>
          </Reveal>
        ) : null}
      </div>
    </section>
  );
}
