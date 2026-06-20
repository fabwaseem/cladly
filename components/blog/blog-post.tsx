import Link from "next/link";

import { BlogCta } from "@/components/blog/blog-cta";
import { BlogToc } from "@/components/blog/blog-toc";
import { ReadingProgress } from "@/components/blog/reading-progress";
import { RelatedPosts } from "@/components/blog/related-posts";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import type { BlogPostSummary, CompiledBlogPost } from "@/lib/blog/types";
import { formatBlogDate } from "@/lib/blog/utils";

type BlogPostProps = {
  post: CompiledBlogPost;
  relatedPosts: BlogPostSummary[];
};

export function BlogPost({ post, relatedPosts }: BlogPostProps) {
  const showUpdated =
    post.updatedAt &&
    new Date(post.updatedAt).getTime() !==
      new Date(post.publishedAt).getTime();

  return (
    <>
      <ReadingProgress />
      <Container className="py-12 md:py-16">
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_240px] lg:gap-12 xl:gap-16">
          <article className="min-w-0">
            <header>
              <Link
                href={`/blog/category/${post.categorySlug}`}
                className="inline-block"
              >
                <Badge variant="neutral">{post.category}</Badge>
              </Link>
              <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-clad-ink md:text-4xl lg:text-[2.75rem] lg:leading-tight">
                {post.title}
              </h1>
              <p className="mt-4 text-lg leading-relaxed text-clad-ink-muted">
                {post.description}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-clad-ink-muted">
                <span>By {post.author}</span>
                <span aria-hidden>·</span>
                <time dateTime={post.publishedAt}>
                  {formatBlogDate(post.publishedAt)}
                </time>
                <span aria-hidden>·</span>
                <span>{post.readingTime} min read</span>
                {showUpdated && (
                  <>
                    <span aria-hidden>·</span>
                    <span>
                      Updated on{" "}
                      <time dateTime={post.updatedAt}>
                        {formatBlogDate(post.updatedAt)}
                      </time>
                    </span>
                  </>
                )}
              </div>
              {post.tags.length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <li key={tag}>
                      <span className="rounded-full border border-clad-border bg-clad-surface-2 px-3 py-1 text-xs text-clad-ink-muted">
                        {tag}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </header>

            <div className="mt-6 lg:hidden">
              <BlogToc items={post.toc} />
            </div>

            <div className="mt-8">{post.content}</div>

            <div className="mt-12">
              <BlogCta />
            </div>

            <RelatedPosts posts={relatedPosts} />
          </article>

          <aside className="hidden lg:block">
            <BlogToc items={post.toc} />
          </aside>
        </div>
      </Container>
    </>
  );
}
