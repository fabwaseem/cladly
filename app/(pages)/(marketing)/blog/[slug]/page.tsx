import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CinematicBlogPost } from "@/components/landing/cinematic/cinematic-blog-post";
import { JsonLd } from "@/components/seo/json-ld";
import { compileBlogPost } from "@/lib/blog/mdx";
import {
  buildBlogBreadcrumbJsonLd,
  buildBlogPostMetadata,
  buildBlogPostingJsonLd,
} from "@/lib/blog/metadata";
import { getAllPosts, getPostBySlug } from "@/lib/blog/posts";
import { getRelatedPosts } from "@/lib/blog/related";

export const revalidate = 3600;

type BlogPostPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return {};
  return buildBlogPostMetadata(post);
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const compiled = await compileBlogPost(post);
  const relatedPosts = getRelatedPosts(post, await getAllPosts());

  return (
    <>
      <JsonLd data={buildBlogPostingJsonLd(post)} />
      <JsonLd data={buildBlogBreadcrumbJsonLd(post)} />
      <CinematicBlogPost post={compiled} relatedPosts={relatedPosts}>
        {compiled.content}
      </CinematicBlogPost>
    </>
  );
}
