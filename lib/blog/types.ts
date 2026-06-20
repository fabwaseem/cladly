import type { ReactNode } from "react";

export type BlogFrontmatter = {
  title: string;
  slug: string;
  publishedAt: string;
  updatedAt: string;
  description: string;
  category: string;
  tags: string[];
  author: string;
  readingTime?: number;
  featured: boolean;
  ogImage?: string;
};

export type BlogPostMeta = BlogFrontmatter & {
  readingTime: number;
  categorySlug: string;
};

export type BlogPost = BlogPostMeta & {
  content: string;
};

export type BlogPostSummary = BlogPostMeta;

export type TocItem = {
  id: string;
  text: string;
  level: 2 | 3;
};

export type CompiledBlogPost = BlogPostMeta & {
  content: ReactNode;
  toc: TocItem[];
};

export const POSTS_PER_PAGE = 10;
