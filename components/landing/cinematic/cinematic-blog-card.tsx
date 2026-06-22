"use client";

import Link from "next/link";

import type { BlogPostSummary } from "@/lib/blog/types";
import { formatBlogDate } from "@/lib/blog/utils";
import { cn } from "@/lib/utils";

import { Reveal } from "./ui/reveal";

type CinematicBlogCardProps = {
  post: BlogPostSummary;
  className?: string;
  featured?: boolean;
  delay?: number;
};

export function CinematicBlogCard({
  post,
  className,
  featured = false,
  delay = 0,
}: CinematicBlogCardProps) {
  return (
    <Reveal delay={delay} ready style="fade-up-scale" className={cn("h-full", className)}>
      <article className="cinema-blog-card h-full">
        <Link href={`/blog/${post.slug}`} className="cinema-blog-card__link">
          <div className="cinema-blog-card__badges">
            <span className="cinema-blog-card__category">{post.category}</span>
            {featured ? <span className="cinema-blog-card__featured">Featured</span> : null}
          </div>
          <h2
            className={cn(
              "cinema-blog-card__title",
              featured && "cinema-blog-card__title--featured",
            )}
          >
            {post.title}
          </h2>
          <p className="cinema-blog-card__description">{post.description}</p>
          <p className="cinema-blog-card__meta">
            {formatBlogDate(post.publishedAt)} · {post.readingTime} min read
          </p>
        </Link>
      </article>
    </Reveal>
  );
}
