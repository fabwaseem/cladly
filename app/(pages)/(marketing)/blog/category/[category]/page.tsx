import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CinematicCategoryPage } from "@/components/landing/cinematic/cinematic-category-page";
import { buildBlogCategoryMetadata } from "@/lib/blog/metadata";
import { getAllCategories, getPostsByCategory } from "@/lib/blog/posts";

export const revalidate = 3600;

type CategoryPageProps = {
  params: Promise<{ category: string }>;
};

export async function generateStaticParams() {
  const categories = await getAllCategories();
  return categories.map((category) => ({
    category: category.slug,
  }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { category: categorySlug } = await params;
  const categories = await getAllCategories();
  const category = categories.find((item) => item.slug === categorySlug);
  if (!category) return {};
  return buildBlogCategoryMetadata(category.name, category.slug);
}

export default async function BlogCategoryPage({ params }: CategoryPageProps) {
  const { category: categorySlug } = await params;
  const categories = await getAllCategories();
  const category = categories.find((item) => item.slug === categorySlug);
  if (!category) notFound();

  const posts = await getPostsByCategory(categorySlug);

  return <CinematicCategoryPage categoryName={category.name} posts={posts} />;
}
