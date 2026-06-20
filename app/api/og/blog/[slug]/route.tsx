import { ImageResponse } from "next/og";

import { getPostBySlug } from "@/lib/blog/posts";
import { BlogPostOgContent } from "@/lib/og/blog-og";
import { OG_SIZE } from "@/lib/og/brand";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return new Response("Not found", { status: 404 });
  }

  return new ImageResponse(
    (
      <BlogPostOgContent
        title={post.title}
        description={post.description}
        category={post.category}
        author={post.author}
        readingTime={post.readingTime}
      />
    ),
    {
      ...OG_SIZE,
      headers: {
        "Cache-Control": "public, max-age=3600, s-maxage=86400",
      },
    },
  );
}
