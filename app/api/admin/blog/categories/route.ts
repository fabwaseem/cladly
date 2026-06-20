import { NextResponse } from "next/server";

import { blogCategoryCreateSchema } from "@/lib/admin/blog-schemas";
import { requireAdminApi } from "@/lib/api/admin-guard";
import {
  createAdminBlogCategory,
  listAdminBlogCategories,
} from "@/lib/services/admin-blog-posts";

export async function GET(request: Request) {
  const { response } = await requireAdminApi(request);
  if (response) return response;

  const categories = await listAdminBlogCategories();
  return NextResponse.json({ categories });
}

export async function POST(request: Request) {
  const { response } = await requireAdminApi(request);
  if (response) return response;

  const body = await request.json();
  const parsed = blogCategoryCreateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input.", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const category = await createAdminBlogCategory(parsed.data);
  return NextResponse.json(category, { status: 201 });
}
