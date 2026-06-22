"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { CinematicBlogCard } from "@/components/landing/cinematic/cinematic-blog-card";
import { Eyebrow, PillButton } from "@/components/landing/cinematic/ui/primitives";
import { LineReveal, Reveal } from "@/components/landing/cinematic/ui/reveal";
import type { BlogPostSummary, CompiledBlogPost } from "@/lib/blog/types";
import { formatBlogDate } from "@/lib/blog/utils";
import { SIGNUP_HREF } from "@/lib/landing/cinematic/constants";

type CinematicBlogPostProps = {
  post: CompiledBlogPost;
  relatedPosts: BlogPostSummary[];
  children: ReactNode;
};

export function CinematicBlogPost({
  post,
  relatedPosts,
  children,
}: CinematicBlogPostProps) {
  const showUpdated =
    post.updatedAt &&
    new Date(post.updatedAt).getTime() !==
      new Date(post.publishedAt).getTime();

  return (
    <section className="cinema-marketing-page">
      <div className="shell cinema-section__shell cinema-section__shell--tight">
        <article className="cinema-blog-article">
          <header className="cinema-blog-hero">
            <Reveal ready style="fade-up">
              <Link href="/blog" className="cinema-blog-hero__back">
                ← All articles
              </Link>
            </Reveal>

            <Reveal ready delay={80} style="fade-up">
              <Link
                href={`/blog/category/${post.categorySlug}`}
                className="cinema-blog-hero__category"
              >
                <Eyebrow bordered>{post.category}</Eyebrow>
              </Link>
            </Reveal>

            <LineReveal
              ready
              as="h1"
              lineStagger={90}
              className="cinema-blog-hero__title"
              lines={[post.title]}
            />

            <Reveal ready delay={160} style="fade-up">
              <p className="cinema-blog-hero__lede">{post.description}</p>
            </Reveal>

            <Reveal ready delay={220} style="fade">
              <p className="cinema-blog-hero__byline">
                <span>{post.author}</span>
                <span aria-hidden>·</span>
                <time dateTime={post.publishedAt}>
                  {formatBlogDate(post.publishedAt)}
                </time>
                <span aria-hidden>·</span>
                <span>{post.readingTime} min read</span>
                {showUpdated ? (
                  <>
                    <span aria-hidden>·</span>
                    <span>
                      Updated{" "}
                      <time dateTime={post.updatedAt}>
                        {formatBlogDate(post.updatedAt)}
                      </time>
                    </span>
                  </>
                ) : null}
              </p>
            </Reveal>

            {post.tags.length > 0 ? (
              <Reveal ready delay={260} style="fade-up">
                <ul className="cinema-blog-hero__tags">
                  {post.tags.map((tag) => (
                    <li key={tag}>
                      <span className="cinema-blog-hero__tag">{tag}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ) : null}
          </header>

          <Reveal ready delay={300} style="fade-up" className="cinema-blog-article__content">
            {children}
          </Reveal>

          <Reveal ready delay={200} style="fade-up-scale" className="cinema-blog-article__cta">
            <aside className="cinema-panel cinema-blog-cta">
              <Eyebrow bordered>Ready when you are</Eyebrow>
              <p className="cinema-blog-cta__title">Ready to upgrade your bio link?</p>
              <p className="cinema-blog-cta__lede">
                Create a beautiful link-in-bio page that converts visitors into
                followers, clients, and fans.
              </p>
              <PillButton variant="dark" arrow="right" href={SIGNUP_HREF}>
                Create your free Cladly page
              </PillButton>
            </aside>
          </Reveal>

          {relatedPosts.length > 0 ? (
            <section className="cinema-blog-related">
              <Reveal ready delay={120} style="fade-up">
                <h2 className="cinema-blog-related__title">Related posts</h2>
              </Reveal>
              <div className="cinema-blog-grid cinema-blog-grid--related">
                {relatedPosts.map((related, index) => (
                  <CinematicBlogCard
                    key={related.slug}
                    post={related}
                    delay={180 + index * 70}
                  />
                ))}
              </div>
            </section>
          ) : null}
        </article>
      </div>
    </section>
  );
}
