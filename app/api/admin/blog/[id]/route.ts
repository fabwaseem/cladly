import { NextResponse } from "next/server";

import { blogPostWriteSchema } from "@/lib/admin/blog-schemas";
import { requireAdminApi } from "@/lib/api/admin-guard";
import {
  deleteAdminBlogPost,
  getAdminBlogPost,
  updateAdminBlogPost,
} from "@/lib/services/admin-blog-posts";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, context: RouteContext) {
  const { response } = await requireAdminApi(request);
  if (response) return response;

  const { id } = await context.params;
  const post = await getAdminBlogPost(id);

  if (!post) {
    return NextResponse.json({ error: "Post not found." }, { status: 404 });
  }

  return NextResponse.json(post);
}

export async function PUT(request: Request, context: RouteContext) {
  const { response } = await requireAdminApi(request);
  if (response) return response;

  const { id } = await context.params;
  const body = await request.json();
  const parsed = blogPostWriteSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input.", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const post = await updateAdminBlogPost(id, parsed.data);
    return NextResponse.json(post);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to update post.";
    const status = message === "Post not found." ? 404 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  const { response } = await requireAdminApi(request);
  if (response) return response;

  const { id } = await context.params;

  try {
    await deleteAdminBlogPost(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to delete post.";
    const status = message === "Post not found." ? 404 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
