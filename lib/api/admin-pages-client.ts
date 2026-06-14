import type {
  AdminPageAnalytics,
  AdminPageDetail,
  AdminPageListResult,
  AdminPageSortDirection,
  AdminPageSortField,
  AdminPageStatusFilter,
  AdminPageAction,
} from "@/lib/admin/page-types";
import { impersonateAdminUser } from "@/lib/api/admin-users-client";
import { setActiveProfileId } from "@/lib/api/profile-client";

export type AdminPagesQuery = {
  search?: string;
  status?: AdminPageStatusFilter;
  sortBy?: AdminPageSortField;
  sortDirection?: AdminPageSortDirection;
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

export async function fetchAdminPages(
  query: AdminPagesQuery,
): Promise<AdminPageListResult> {
  const qs = buildQuery({
    search: query.search,
    status: query.status,
    sortBy: query.sortBy,
    sortDirection: query.sortDirection,
    page: query.page,
    pageSize: query.pageSize,
  });

  const response = await fetch(`/api/admin/pages?${qs}`);
  if (!response.ok) throw new Error("Unable to load pages.");
  return response.json() as Promise<AdminPageListResult>;
}

export async function fetchAdminPage(pageId: string): Promise<AdminPageDetail> {
  const response = await fetch(`/api/admin/pages/${pageId}`);
  if (!response.ok) throw new Error("Unable to load page.");
  return response.json() as Promise<AdminPageDetail>;
}

export async function fetchAdminPageAnalytics(
  pageId: string,
  days: number,
): Promise<AdminPageAnalytics> {
  const response = await fetch(`/api/admin/pages/${pageId}/analytics?days=${days}`);
  if (!response.ok) throw new Error("Unable to load analytics.");
  return response.json() as Promise<AdminPageAnalytics>;
}

export async function runAdminPageAction(pageId: string, action: AdminPageAction) {
  const response = await fetch(`/api/admin/pages/${pageId}/actions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action }),
  });

  const data = (await response.json().catch(() => ({}))) as {
    error?: string;
    ok?: boolean;
    result?: { clonedProfileId?: string; username?: string };
  };

  if (!response.ok) {
    throw new Error(data.error ?? "Action failed.");
  }

  return data;
}

export async function openPageEditor(userId: string, profileId: string) {
  await impersonateAdminUser(userId);
  setActiveProfileId(profileId);
  window.location.href = "/dashboard";
}
