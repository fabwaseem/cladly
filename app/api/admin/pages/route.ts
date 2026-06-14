import { NextResponse } from "next/server";

import type {
  AdminPageSortDirection,
  AdminPageSortField,
  AdminPageStatusFilter,
} from "@/lib/admin/page-types";
import { requireAdminApi } from "@/lib/api/admin-guard";
import { listAdminPages } from "@/lib/services/admin-pages";

function param(value: string | null) {
  return value?.trim() || undefined;
}

export async function GET(request: Request) {
  const { response } = await requireAdminApi(request);
  if (response) return response;

  const { searchParams } = new URL(request.url);

  const result = await listAdminPages({
    search: param(searchParams.get("search")),
    status: (param(searchParams.get("status")) ?? "all") as AdminPageStatusFilter,
    sortBy: (param(searchParams.get("sortBy")) ?? "createdAt") as AdminPageSortField,
    sortDirection: (param(searchParams.get("sortDirection")) ??
      "desc") as AdminPageSortDirection,
    page: Number(searchParams.get("page") ?? 1),
    pageSize: Number(searchParams.get("pageSize") ?? 20),
  });

  return NextResponse.json(result);
}
