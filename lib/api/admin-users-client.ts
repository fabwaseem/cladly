import type {
  AdminBulkAction,
  AdminUserAction,
  AdminUserDetail,
  AdminUserListResult,
  AdminUserSortDirection,
  AdminUserSortField,
  AdminUserStatusFilter,
} from "@/lib/admin/user-types";
import { authClient } from "@/lib/auth-client";
import { clearActiveProfileId } from "@/lib/api/profile-client";

export type AdminUsersQuery = {
  search?: string;
  role?: string;
  plan?: string;
  status?: AdminUserStatusFilter;
  sortBy?: AdminUserSortField;
  sortDirection?: AdminUserSortDirection;
  page?: number;
  pageSize?: number;
};

function buildQuery(params: Record<string, string | number | undefined>) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      query.set(key, String(value));
    }
  }
  return query.toString();
}

export async function fetchAdminUsers(
  query: AdminUsersQuery,
): Promise<AdminUserListResult> {
  const qs = buildQuery({
    search: query.search,
    role: query.role,
    plan: query.plan,
    status: query.status,
    sortBy: query.sortBy,
    sortDirection: query.sortDirection,
    page: query.page,
    pageSize: query.pageSize,
  });

  const response = await fetch(`/api/admin/users?${qs}`);
  if (!response.ok) throw new Error("Unable to load users.");
  return response.json() as Promise<AdminUserListResult>;
}

export async function fetchAdminUser(userId: string): Promise<AdminUserDetail> {
  const response = await fetch(`/api/admin/users/${userId}`);
  if (!response.ok) throw new Error("Unable to load user.");
  return response.json() as Promise<AdminUserDetail>;
}

export function adminUsersExportUrl(
  query: AdminUsersQuery,
  format: "csv" | "excel",
): string {
  const qs = buildQuery({
    search: query.search,
    role: query.role,
    plan: query.plan,
    status: query.status,
    sortBy: query.sortBy,
    sortDirection: query.sortDirection,
    format,
  });
  return `/api/admin/users/export?${qs}`;
}

export async function impersonateAdminUser(userId: string) {
  const result = await authClient.admin.impersonateUser({ userId });

  if (result.error) {
    throw new Error(result.error.message ?? "Impersonation failed.");
  }

  clearActiveProfileId();

  return result.data;
}

export async function stopImpersonatingAdmin() {
  const result = await authClient.admin.stopImpersonating();

  if (result.error) {
    throw new Error(result.error.message ?? "Could not stop impersonating.");
  }

  return result.data;
}

export async function runAdminUserAction(
  userId: string,
  action: AdminUserAction,
  payload?: {
    banReason?: string;
    banExpiresIn?: number;
    newPassword?: string;
    targetUserId?: string;
    creditDelta?: number;
  },
) {
  const response = await fetch(`/api/admin/users/${userId}/actions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...payload }),
  });

  const data = (await response.json().catch(() => ({}))) as {
    error?: string;
    ok?: boolean;
  };

  if (!response.ok) {
    throw new Error(data.error ?? "Action failed.");
  }

  return data;
}

export async function runAdminBulkAction(
  action: AdminBulkAction,
  userIds: string[],
  payload?: { banReason?: string; emailSubject?: string; emailBody?: string },
) {
  const response = await fetch("/api/admin/users/bulk", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, userIds, ...payload }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error ?? "Bulk action failed.");
  }

  return data;
}
