import { NextResponse } from "next/server";

import type {
  AdminUserSortDirection,
  AdminUserSortField,
  AdminUserStatusFilter,
} from "@/lib/admin/user-types";
import { requireAdminApi } from "@/lib/api/admin-guard";
import { listAdminUsers } from "@/lib/services/admin-users";

function param(value: string | null) {
  return value?.trim() || undefined;
}

export async function GET(request: Request) {
  const { response } = await requireAdminApi(request);
  if (response) return response;

  const { searchParams } = new URL(request.url);

  const page = Number.parseInt(searchParams.get("page") ?? "1", 10);
  const pageSize = Number.parseInt(searchParams.get("pageSize") ?? "20", 10);
  const sortBy = param(searchParams.get("sortBy")) as AdminUserSortField | undefined;
  const sortDirection = param(searchParams.get("sortDirection")) as
    | AdminUserSortDirection
    | undefined;
  const status = param(searchParams.get("status")) as AdminUserStatusFilter | undefined;

  const result = await listAdminUsers({
    search: param(searchParams.get("search")),
    role: param(searchParams.get("role")),
    plan: param(searchParams.get("plan")),
    status: status ?? "all",
    sortBy: sortBy ?? "createdAt",
    sortDirection: sortDirection ?? "desc",
    page: Number.isFinite(page) ? page : 1,
    pageSize: Number.isFinite(pageSize) ? pageSize : 20,
  });

  return NextResponse.json(result);
}
