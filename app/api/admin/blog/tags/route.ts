import { NextResponse } from "next/server";

import { blogTagCreateSchema } from "@/lib/admin/blog-schemas";
import { requireAdminApi } from "@/lib/api/admin-guard";
import {
  createAdminBlogTag,
  listAdminBlogTags,
} from "@/lib/services/admin-blog-posts";

export async function GET(request: Request) {
  const { response } = await requireAdminApi(request);
  if (response) return response;

  const tags = await listAdminBlogTags();
  return NextResponse.json({ tags });
}

export async function POST(request: Request) {
  const { response } = await requireAdminApi(request);
  if (response) return response;

  const body = await request.json();
  const parsed = blogTagCreateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input.", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const tag = await createAdminBlogTag(parsed.data);
  return NextResponse.json(tag, { status: 201 });
}
