import { NextResponse } from "next/server";

import { usersToCsv, usersToExcelTsv } from "@/lib/admin/export-users";
import type {
  AdminUserSortDirection,
  AdminUserSortField,
  AdminUserStatusFilter,
} from "@/lib/admin/user-types";
import { requireAdminApi } from "@/lib/api/admin-guard";
import { getAdminUsersForExport } from "@/lib/services/admin-users";

function param(value: string | null) {
  return value?.trim() || undefined;
}

export async function GET(request: Request) {
  const { response } = await requireAdminApi(request);
  if (response) return response;

  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") === "excel" ? "excel" : "csv";
  const sortBy = param(searchParams.get("sortBy")) as AdminUserSortField | undefined;
  const sortDirection = param(searchParams.get("sortDirection")) as
    | AdminUserSortDirection
    | undefined;
  const status = param(searchParams.get("status")) as AdminUserStatusFilter | undefined;

  const rows = await getAdminUsersForExport({
    search: param(searchParams.get("search")),
    role: param(searchParams.get("role")),
    plan: param(searchParams.get("plan")),
    status: status ?? "all",
    sortBy: sortBy ?? "createdAt",
    sortDirection: sortDirection ?? "desc",
  });

  const users = rows.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    emailVerified: user.emailVerified,
    role: user.role,
    plan: user.plan as "free" | "pro" | "business",
    status: user.status,
    banReason: user.banReason,
    bannedAt: user.bannedAt?.toISOString() ?? null,
    deletedAt: user.deletedAt?.toISOString() ?? null,
    profileCount: user._count.profiles,
    createdAt: user.createdAt.toISOString(),
    lastLoginIp: user.lastLoginIp,
    providers: user.accounts.map((a) => a.providerId),
  }));

  const content = format === "excel" ? usersToExcelTsv(users) : usersToCsv(users);
  const filename = format === "excel" ? "cladly-users.xls" : "cladly-users.csv";
  const contentType =
    format === "excel"
      ? "application/vnd.ms-excel; charset=utf-8"
      : "text/csv; charset=utf-8";

  return new NextResponse(content, {
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
