import "server-only";

import type { BlogPost, BlogPostSummary } from "@/lib/blog/types";
import { POSTS_PER_PAGE } from "@/lib/blog/types";
import {
  blogPostInclude,
  publishedWhere,
  serializeBlogPost,
  serializeBlogPostSummary,
} from "@/lib/blog/serialize";
import { prisma } from "@/lib/prisma";

export async function getAllPosts(): Promise<BlogPostSummary[]> {
  const posts = await prisma.blogPost.findMany({
    where: publishedWhere,
    include: blogPostInclude,
    orderBy: { publishedAt: "desc" },
  });

  return posts.map(serializeBlogPostSummary);
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  const post = await prisma.blogPost.findFirst({
    where: { slug, ...publishedWhere },
    include: blogPostInclude,
  });

  if (!post) return null;
  return serializeBlogPost(post);
}

export async function getAllSlugs(): Promise<string[]> {
  const posts = await prisma.blogPost.findMany({
    where: publishedWhere,
    select: { slug: true },
    orderBy: { publishedAt: "desc" },
  });

  return posts.map((post) => post.slug);
}

export async function getPostsByCategory(
  categorySlug: string,
): Promise<BlogPostSummary[]> {
  const posts = await prisma.blogPost.findMany({
    where: {
      ...publishedWhere,
      category: { slug: categorySlug },
    },
    include: blogPostInclude,
    orderBy: { publishedAt: "desc" },
  });

  return posts.map(serializeBlogPostSummary);
}

export async function getAllCategories(): Promise<
  { name: string; slug: string; count: number }[]
> {
  const categories = await prisma.blogCategory.findMany({
    include: {
      _count: {
        select: {
          posts: { where: publishedWhere },
        },
      },
    },
    orderBy: { name: "asc" },
  });

  return categories
    .filter((category) => category._count.posts > 0)
    .map((category) => ({
      name: category.name,
      slug: category.slug,
      count: category._count.posts,
    }));
}

export async function getAllTags(): Promise<
  { id: string; name: string; slug: string; count: number }[]
> {
  const tags = await prisma.blogTag.findMany({
    include: {
      _count: {
        select: {
          posts: {
            where: { post: publishedWhere },
          },
        },
      },
    },
    orderBy: { name: "asc" },
  });

  return tags.map((tag) => ({
    id: tag.id,
    name: tag.name,
    slug: tag.slug,
    count: tag._count.posts,
  }));
}

export async function getFeaturedPosts(): Promise<BlogPostSummary[]> {
  const posts = await prisma.blogPost.findMany({
    where: { ...publishedWhere, featured: true },
    include: blogPostInclude,
    orderBy: { publishedAt: "desc" },
  });

  return posts.map(serializeBlogPostSummary);
}

export async function getPaginatedPosts(
  page: number,
  perPage: number = 12,
): Promise<{
  posts: BlogPostSummary[];
  totalPages: number;
  currentPage: number;
  totalPosts: number;
}> {
  const totalPosts = await prisma.blogPost.count({ where: publishedWhere });
  const totalPages = Math.max(1, Math.ceil(totalPosts / perPage));
  const currentPage = Math.min(Math.max(1, page), totalPages);

  const posts = await prisma.blogPost.findMany({
    where: publishedWhere,
    include: blogPostInclude,
    orderBy: { publishedAt: "desc" },
    skip: (currentPage - 1) * perPage,
    take: perPage,
  });

  return {
    posts: posts.map(serializeBlogPostSummary),
    totalPages,
    currentPage,
    totalPosts,
  };
}

export { POSTS_PER_PAGE };
