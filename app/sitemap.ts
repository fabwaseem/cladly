import type { MetadataRoute } from "next";

import { getBlogPostUrl, getBlogCategoryUrl } from "@/lib/blog/metadata";
import { getAllCategories, getAllPosts } from "@/lib/blog/posts";
import { prisma } from "@/lib/prisma";
import { absoluteUrl, siteConfig } from "@/lib/seo/site";

// Regenerate hourly so newly published profiles show up
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = siteConfig.url;

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/login`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/signup`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/terms-of-service`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${baseUrl}/refund-policy`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: absoluteUrl("/blog"),
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
  ];

  const blogPosts = await getAllPosts();
  const blogCategories = await getAllCategories();

  const blogRoutes: MetadataRoute.Sitemap = [
    ...blogPosts.map((post) => ({
      url: getBlogPostUrl(post.slug),
      lastModified: new Date(post.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...blogCategories.map((category) => ({
      url: getBlogCategoryUrl(category.slug),
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];

  const profiles = await prisma.profile.findMany({
    where: { published: true, adminDisabled: false, seoRobotsNoIndex: false },
    select: { username: true, updatedAt: true },
    orderBy: { updatedAt: "desc" },
    take: 50_000,
  });

  const profileRoutes: MetadataRoute.Sitemap = profiles.map((profile) => ({
    url: `${baseUrl}/${profile.username}`,
    lastModified: profile.updatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...blogRoutes, ...profileRoutes];
}
