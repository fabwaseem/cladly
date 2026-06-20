import type {
  AdminBlogCategoryItem,
  AdminBlogDetail,
  AdminBlogListResult,
  AdminBlogSortDirection,
  AdminBlogSortField,
  AdminBlogStatusFilter,
  AdminBlogTagItem,
  AdminBlogCreateInput,
  AdminBlogUpdateInput,
} from "@/lib/admin/blog-types";

export type AdminBlogQuery = {
  search?: string;
  status?: AdminBlogStatusFilter;
  categoryId?: string;
  tagId?: string;
  sortBy?: AdminBlogSortField;
  sortDirection?: AdminBlogSortDirection;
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

export async function fetchAdminBlogPosts(
  query: AdminBlogQuery,
): Promise<AdminBlogListResult> {
  const qs = buildQuery({
    search: query.search,
    status: query.status,
    categoryId: query.categoryId,
    tagId: query.tagId,
    sortBy: query.sortBy,
    sortDirection: query.sortDirection,
    page: query.page,
    pageSize: query.pageSize,
  });

  const response = await fetch(`/api/admin/blog?${qs}`);
  if (!response.ok) throw new Error("Unable to load blog posts.");
  return response.json() as Promise<AdminBlogListResult>;
}

export async function fetchAdminBlogPost(id: string): Promise<AdminBlogDetail> {
  const response = await fetch(`/api/admin/blog/${id}`);
  if (!response.ok) throw new Error("Unable to load blog post.");
  return response.json() as Promise<AdminBlogDetail>;
}

export async function createAdminBlogPost(
  input: AdminBlogCreateInput,
): Promise<AdminBlogDetail> {
  const response = await fetch("/api/admin/blog", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!response.ok) {
    const data = (await response.json()) as { error?: string };
    throw new Error(data.error ?? "Unable to create blog post.");
  }
  return response.json() as Promise<AdminBlogDetail>;
}

export async function updateAdminBlogPost(
  id: string,
  input: AdminBlogUpdateInput,
): Promise<AdminBlogDetail> {
  const response = await fetch(`/api/admin/blog/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!response.ok) {
    const data = (await response.json()) as { error?: string };
    throw new Error(data.error ?? "Unable to update blog post.");
  }
  return response.json() as Promise<AdminBlogDetail>;
}

export async function deleteAdminBlogPost(id: string): Promise<void> {
  const response = await fetch(`/api/admin/blog/${id}`, { method: "DELETE" });
  if (!response.ok) {
    const data = (await response.json()) as { error?: string };
    throw new Error(data.error ?? "Unable to delete blog post.");
  }
}

export async function fetchAdminBlogCategories(): Promise<AdminBlogCategoryItem[]> {
  const response = await fetch("/api/admin/blog/categories");
  if (!response.ok) throw new Error("Unable to load categories.");
  const data = (await response.json()) as { categories: AdminBlogCategoryItem[] };
  return data.categories;
}

export async function createAdminBlogCategory(name: string): Promise<AdminBlogCategoryItem> {
  const response = await fetch("/api/admin/blog/categories", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
  if (!response.ok) throw new Error("Unable to create category.");
  return response.json() as Promise<AdminBlogCategoryItem>;
}

export async function fetchAdminBlogTags(): Promise<AdminBlogTagItem[]> {
  const response = await fetch("/api/admin/blog/tags");
  if (!response.ok) throw new Error("Unable to load tags.");
  const data = (await response.json()) as { tags: AdminBlogTagItem[] };
  return data.tags;
}

export async function createAdminBlogTag(name: string): Promise<AdminBlogTagItem> {
  const response = await fetch("/api/admin/blog/tags", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
  if (!response.ok) throw new Error("Unable to create tag.");
  return response.json() as Promise<AdminBlogTagItem>;
}
