import "server-only";

import { revalidatePath } from "next/cache";

import type {
  AdminBlogCategoryCreateInput,
  AdminBlogCategoryItem,
  AdminBlogCreateInput,
  AdminBlogDetail,
  AdminBlogListItem,
  AdminBlogListResult,
  AdminBlogSortDirection,
  AdminBlogSortField,
  AdminBlogStatusFilter,
  AdminBlogTagCreateInput,
  AdminBlogTagItem,
  AdminBlogUpdateInput,
} from "@/lib/admin/blog-types";
import { calculateReadingTime } from "@/lib/blog/reading-time";
import { blogPostInclude } from "@/lib/blog/serialize";
import { slugifyCategory, slugifyTag } from "@/lib/blog/utils";
import { cleanupRemovedBlogImages, deleteBlogImagesFromContent } from "@/lib/cloudinary/cleanup-blog-images";
import { prisma } from "@/lib/prisma";

export type ListAdminBlogPostsParams = {
  search?: string;
  status?: AdminBlogStatusFilter;
  categoryId?: string;
  tagId?: string;
  sortBy?: AdminBlogSortField;
  sortDirection?: AdminBlogSortDirection;
  page?: number;
  pageSize?: number;
};

function serializeListItem(post: {
  id: string;
  slug: string;
  title: string;
  description: string;
  author: string;
  featured: boolean;
  status: string;
  readingTime: number | null;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  category: { id: string; name: string; slug: string };
  tags: { tag: { name: string } }[];
}): AdminBlogListItem {
  return {
    id: post.id,
    slug: post.slug,
    title: post.title,
    description: post.description,
    categoryId: post.category.id,
    categoryName: post.category.name,
    categorySlug: post.category.slug,
    tagNames: post.tags.map((entry) => entry.tag.name),
    author: post.author,
    featured: post.featured,
    status: post.status as AdminBlogListItem["status"],
    readingTime: post.readingTime,
    publishedAt: post.publishedAt?.toISOString() ?? null,
    createdAt: post.createdAt.toISOString(),
    updatedAt: post.updatedAt.toISOString(),
  };
}

function buildWhere(params: ListAdminBlogPostsParams) {
  const where: {
    OR?: Array<Record<string, unknown>>;
    status?: "draft" | "published";
    featured?: boolean;
    categoryId?: string;
    tags?: { some: { tagId: string } };
  } = {};

  if (params.search?.trim()) {
    const q = params.search.trim();
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { slug: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { author: { contains: q, mode: "insensitive" } },
    ];
  }

  switch (params.status) {
    case "draft":
      where.status = "draft";
      break;
    case "published":
      where.status = "published";
      break;
    case "featured":
      where.featured = true;
      break;
    default:
      break;
  }

  if (params.categoryId) {
    where.categoryId = params.categoryId;
  }

  if (params.tagId) {
    where.tags = { some: { tagId: params.tagId } };
  }

  return where;
}

function resolvePublishedAt(
  status: AdminBlogCreateInput["status"],
  publishedAt?: string | null,
): Date | null {
  if (status !== "published") return null;
  if (publishedAt) return new Date(publishedAt);
  return new Date();
}

async function syncPostTags(postId: string, tagIds: string[]) {
  await prisma.blogPostTag.deleteMany({ where: { postId } });
  if (tagIds.length === 0) return;
  await prisma.blogPostTag.createMany({
    data: tagIds.map((tagId) => ({ postId, tagId })),
    skipDuplicates: true,
  });
}

export function revalidateBlogPaths(slug?: string) {
  revalidatePath("/blog");
  revalidatePath("/blog/sitemap.xml");
  revalidatePath("/sitemap.xml");
  if (slug) {
    revalidatePath(`/blog/${slug}`);
  }
}

export async function listAdminBlogPosts(
  params: ListAdminBlogPostsParams,
): Promise<AdminBlogListResult> {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(100, Math.max(10, params.pageSize ?? 20));
  const sortBy = params.sortBy ?? "updatedAt";
  const sortDirection = params.sortDirection ?? "desc";
  const where = buildWhere(params);

  const [total, posts] = await Promise.all([
    prisma.blogPost.count({ where }),
    prisma.blogPost.findMany({
      where,
      include: blogPostInclude,
      orderBy: { [sortBy]: sortDirection },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    posts: posts.map(serializeListItem),
    total,
    page,
    pageSize,
  };
}

export async function getAdminBlogPost(id: string): Promise<AdminBlogDetail | null> {
  const post = await prisma.blogPost.findUnique({
    where: { id },
    include: blogPostInclude,
  });

  if (!post) return null;

  return {
    ...serializeListItem(post),
    content: post.content,
    tagIds: post.tags.map((entry) => entry.tag.id),
    ogImage: post.ogImage,
  };
}

export async function createAdminBlogPost(
  input: AdminBlogCreateInput,
): Promise<AdminBlogDetail> {
  const readingTime =
    input.readingTime ?? calculateReadingTime(input.content);

  const post = await prisma.blogPost.create({
    data: {
      slug: input.slug,
      title: input.title,
      description: input.description.slice(0, 160),
      content: input.content,
      categoryId: input.categoryId,
      author: input.author,
      featured: input.featured,
      status: input.status,
      readingTime,
      ogImage: input.ogImage ?? null,
      publishedAt: resolvePublishedAt(input.status, input.publishedAt),
    },
    include: blogPostInclude,
  });

  await syncPostTags(post.id, input.tagIds);
  revalidateBlogPaths(post.slug);

  const detail = await getAdminBlogPost(post.id);
  if (!detail) throw new Error("Failed to load created post.");
  return detail;
}

export async function updateAdminBlogPost(
  id: string,
  input: AdminBlogUpdateInput,
): Promise<AdminBlogDetail> {
  const existing = await prisma.blogPost.findUnique({ where: { id } });
  if (!existing) throw new Error("Post not found.");

  const readingTime =
    input.readingTime ?? calculateReadingTime(input.content);

  const publishedAt =
    input.status === "published"
      ? resolvePublishedAt(input.status, input.publishedAt) ??
        existing.publishedAt ??
        new Date()
      : null;

  await prisma.blogPost.update({
    where: { id },
    data: {
      slug: input.slug,
      title: input.title,
      description: input.description.slice(0, 160),
      content: input.content,
      categoryId: input.categoryId,
      author: input.author,
      featured: input.featured,
      status: input.status,
      readingTime,
      ogImage: input.ogImage ?? null,
      publishedAt,
    },
  });

  await syncPostTags(id, input.tagIds);

  await cleanupRemovedBlogImages({
    previousContent: existing.content,
    nextContent: input.content,
    previousOgImage: existing.ogImage,
    nextOgImage: input.ogImage ?? null,
  });

  revalidateBlogPaths(input.slug);
  if (existing.slug !== input.slug) {
    revalidateBlogPaths(existing.slug);
  }

  const detail = await getAdminBlogPost(id);
  if (!detail) throw new Error("Failed to load updated post.");
  return detail;
}

export async function deleteAdminBlogPost(id: string): Promise<void> {
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) throw new Error("Post not found.");

  await deleteBlogImagesFromContent(post.content, post.ogImage);
  await prisma.blogPost.delete({ where: { id } });
  revalidateBlogPaths(post.slug);
}

export async function listAdminBlogCategories(): Promise<AdminBlogCategoryItem[]> {
  const categories = await prisma.blogCategory.findMany({
    include: { _count: { select: { posts: true } } },
    orderBy: { name: "asc" },
  });

  return categories.map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    postCount: category._count.posts,
  }));
}

export async function createAdminBlogCategory(
  input: AdminBlogCategoryCreateInput,
): Promise<AdminBlogCategoryItem> {
  const slug = slugifyCategory(input.name);
  const category = await prisma.blogCategory.upsert({
    where: { slug },
    create: {
      name: input.name.trim(),
      slug,
      description: input.description ?? null,
    },
    update: {
      name: input.name.trim(),
      description: input.description ?? null,
    },
    include: { _count: { select: { posts: true } } },
  });

  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    postCount: category._count.posts,
  };
}

export async function listAdminBlogTags(): Promise<AdminBlogTagItem[]> {
  const tags = await prisma.blogTag.findMany({
    include: { _count: { select: { posts: true } } },
    orderBy: { name: "asc" },
  });

  return tags.map((tag) => ({
    id: tag.id,
    name: tag.name,
    slug: tag.slug,
    postCount: tag._count.posts,
  }));
}

export async function createAdminBlogTag(
  input: AdminBlogTagCreateInput,
): Promise<AdminBlogTagItem> {
  const slug = slugifyTag(input.name);
  const tag = await prisma.blogTag.upsert({
    where: { slug },
    create: { name: input.name.trim(), slug },
    update: { name: input.name.trim() },
    include: { _count: { select: { posts: true } } },
  });

  return {
    id: tag.id,
    name: tag.name,
    slug: tag.slug,
    postCount: tag._count.posts,
  };
}
