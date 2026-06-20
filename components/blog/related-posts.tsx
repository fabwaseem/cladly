import { BlogCard } from "@/components/blog/blog-card";
import { Container } from "@/components/ui/container";
import type { BlogPostSummary } from "@/lib/blog/types";

type RelatedPostsProps = {
  posts: BlogPostSummary[];
};

export function RelatedPosts({ posts }: RelatedPostsProps) {
  if (posts.length === 0) return null;

  return (
    <section className="mt-16 border-t border-clad-border pt-12">
      <h2 className="font-display text-2xl font-bold text-clad-ink">
        Related posts
      </h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <BlogCard key={post.slug} post={post} />
        ))}
      </div>
    </section>
  );
}
