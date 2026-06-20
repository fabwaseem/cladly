import type { BlogPostSummary } from "@/lib/blog/types";

export function getRelatedPosts(
  current: BlogPostSummary,
  allPosts: BlogPostSummary[],
  limit = 3,
): BlogPostSummary[] {
  const currentTags = new Set(current.tags.map((tag) => tag.toLowerCase()));

  const scored = allPosts
    .filter((post) => post.slug !== current.slug)
    .map((post) => {
      const overlap = post.tags.filter((tag) =>
        currentTags.has(tag.toLowerCase()),
      ).length;
      return { post, overlap };
    })
    .filter(({ overlap }) => overlap > 0)
    .sort((a, b) => {
      if (b.overlap !== a.overlap) return b.overlap - a.overlap;
      return (
        new Date(b.post.publishedAt).getTime() -
        new Date(a.post.publishedAt).getTime()
      );
    });

  if (scored.length >= limit) {
    return scored.slice(0, limit).map(({ post }) => post);
  }

  const relatedSlugs = new Set(scored.map(({ post }) => post.slug));
  const fallback = allPosts
    .filter(
      (post) => post.slug !== current.slug && !relatedSlugs.has(post.slug),
    )
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    )
    .slice(0, limit - scored.length);

  return [...scored.map(({ post }) => post), ...fallback];
}
