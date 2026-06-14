import { NextResponse } from "next/server";

import type {
  AdminSubscriptionSortDirection,
  AdminSubscriptionSortField,
  AdminSubscriptionStatus,
} from "@/lib/admin/subscription-types";
import { requireAdminApi } from "@/lib/api/admin-guard";
import { listAdminSubscriptions } from "@/lib/services/admin-subscriptions";

function param(value: string | null) {
  return value?.trim() || undefined;
}

export async function GET(request: Request) {
  const { response } = await requireAdminApi(request);
  if (response) return response;

  const { searchParams } = new URL(request.url);
  const cancelParam = searchParams.get("cancelAtPeriodEnd");

  const result = await listAdminSubscriptions({
    search: param(searchParams.get("search")),
    plan: param(searchParams.get("plan")),
    status: (param(searchParams.get("status")) ?? "all") as AdminSubscriptionStatus,
    cancelAtPeriodEnd:
      cancelParam === "true" ? true : cancelParam === "false" ? false : undefined,
    sortBy: (param(searchParams.get("sortBy")) ??
      "createdAt") as AdminSubscriptionSortField,
    sortDirection: (param(searchParams.get("sortDirection")) ??
      "desc") as AdminSubscriptionSortDirection,
    page: Number(searchParams.get("page") ?? 1),
    pageSize: Number(searchParams.get("pageSize") ?? 20),
  });

  return NextResponse.json(result);
}
