import type { BlogPost, BlogPostMeta, BlogPostSummary } from "@/lib/blog/types";
import { calculateReadingTime } from "@/lib/blog/reading-time";

export type BlogPostWithRelations = {
  id: string;
  slug: string;
  title: string;
  description: string;
  content: string;
  author: string;
  featured: boolean;
  status: string;
  readingTime: number | null;
  ogImage: string | null;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  category: { id: string; name: string; slug: string };
  tags: { tag: { id: string; name: string; slug: string } }[];
};

export function serializeBlogPostMeta(post: BlogPostWithRelations): BlogPostMeta {
  return {
    title: post.title,
    slug: post.slug,
    publishedAt: (post.publishedAt ?? post.createdAt).toISOString(),
    updatedAt: post.updatedAt.toISOString(),
    description: post.description,
    category: post.category.name,
    categorySlug: post.category.slug,
    tags: post.tags.map((entry) => entry.tag.name),
    author: post.author,
    readingTime: post.readingTime ?? calculateReadingTime(post.content),
    featured: post.featured,
    ogImage: post.ogImage ?? undefined,
  };
}

export function serializeBlogPostSummary(
  post: BlogPostWithRelations,
): BlogPostSummary {
  return serializeBlogPostMeta(post);
}

export function serializeBlogPost(post: BlogPostWithRelations): BlogPost {
  return {
    ...serializeBlogPostMeta(post),
    content: post.content,
  };
}

export const blogPostInclude = {
  category: true,
  tags: { include: { tag: true } },
} as const;

export const publishedWhere = {
  status: "published" as const,
};
