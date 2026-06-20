import type { MetadataRoute } from "next";

import { getBlogPostUrl, getBlogCategoryUrl } from "@/lib/blog/metadata";
import { getAllCategories, getAllPosts } from "@/lib/blog/posts";
import { absoluteUrl } from "@/lib/seo/site";

export const revalidate = 3600;

export default async function blogSitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getAllPosts();
  const categories = await getAllCategories();

  const indexEntry: MetadataRoute.Sitemap[number] = {
    url: absoluteUrl("/blog"),
    lastModified: posts[0] ? new Date(posts[0].updatedAt) : new Date(),
    changeFrequency: "daily",
    priority: 0.9,
  };

  const postEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    url: getBlogPostUrl(post.slug),
    lastModified: new Date(post.updatedAt),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const categoryEntries: MetadataRoute.Sitemap = categories.map((category) => ({
    url: getBlogCategoryUrl(category.slug),
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [indexEntry, ...postEntries, ...categoryEntries];
}
