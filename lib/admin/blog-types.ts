export type BlogPostStatus = "draft" | "published";

export type AdminBlogSortField =
  | "createdAt"
  | "updatedAt"
  | "publishedAt"
  | "title";

export type AdminBlogSortDirection = "asc" | "desc";

export type AdminBlogStatusFilter = "all" | "draft" | "published" | "featured";

export type AdminBlogCategoryItem = {
  id: string;
  name: string;
  slug: string;
  postCount: number;
};

export type AdminBlogTagItem = {
  id: string;
  name: string;
  slug: string;
  postCount: number;
};

export type AdminBlogListItem = {
  id: string;
  slug: string;
  title: string;
  description: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  tagNames: string[];
  author: string;
  featured: boolean;
  status: BlogPostStatus;
  readingTime: number | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AdminBlogListResult = {
  posts: AdminBlogListItem[];
  total: number;
  page: number;
  pageSize: number;
};

export type AdminBlogDetail = AdminBlogListItem & {
  content: string;
  tagIds: string[];
  ogImage: string | null;
};

export type AdminBlogCreateInput = {
  title: string;
  slug: string;
  description: string;
  content: string;
  categoryId: string;
  tagIds: string[];
  author: string;
  featured: boolean;
  status: BlogPostStatus;
  publishedAt?: string | null;
  readingTime?: number | null;
  ogImage?: string | null;
};

export type AdminBlogUpdateInput = AdminBlogCreateInput;

export type AdminBlogCategoryCreateInput = {
  name: string;
  description?: string | null;
};

export type AdminBlogTagCreateInput = {
  name: string;
};
