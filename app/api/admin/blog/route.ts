import { NextResponse } from "next/server";

import type {
  AdminBlogSortDirection,
  AdminBlogSortField,
  AdminBlogStatusFilter,
} from "@/lib/admin/blog-types";
import { blogPostWriteSchema } from "@/lib/admin/blog-schemas";
import { requireAdminApi } from "@/lib/api/admin-guard";
import {
  createAdminBlogPost,
  listAdminBlogPosts,
} from "@/lib/services/admin-blog-posts";

function param(value: string | null) {
  return value?.trim() || undefined;
}

export async function GET(request: Request) {
  const { response } = await requireAdminApi(request);
  if (response) return response;

  const { searchParams } = new URL(request.url);

  const result = await listAdminBlogPosts({
    search: param(searchParams.get("search")),
    status: (param(searchParams.get("status")) ?? "all") as AdminBlogStatusFilter,
    categoryId: param(searchParams.get("categoryId")),
    tagId: param(searchParams.get("tagId")),
    sortBy: (param(searchParams.get("sortBy")) ?? "updatedAt") as AdminBlogSortField,
    sortDirection: (param(searchParams.get("sortDirection")) ??
      "desc") as AdminBlogSortDirection,
    page: Number(searchParams.get("page") ?? 1),
    pageSize: Number(searchParams.get("pageSize") ?? 20),
  });

  return NextResponse.json(result);
}

export async function POST(request: Request) {
  const { response } = await requireAdminApi(request);
  if (response) return response;

  const body = await request.json();
  const parsed = blogPostWriteSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input.", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const post = await createAdminBlogPost(parsed.data);
    return NextResponse.json(post, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to create post.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
