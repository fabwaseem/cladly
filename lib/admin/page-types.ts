import type { InsightsDto } from "@/lib/analytics/types";

export type AdminPageSortField =
  | "createdAt"
  | "updatedAt"
  | "views"
  | "username";

export type AdminPageSortDirection = "asc" | "desc";

export type AdminPageStatusFilter =
  | "all"
  | "published"
  | "draft"
  | "disabled"
  | "featured";

export type AdminPageListItem = {
  id: string;
  username: string;
  displayName: string | null;
  userId: string;
  userName: string;
  userEmail: string;
  userStatus: string;
  profileType: string;
  skinId: string;
  published: boolean;
  adminDisabled: boolean;
  featured: boolean;
  views: number;
  blockCount: number;
  clickCount: number;
  createdAt: string;
  updatedAt: string;
};

export type AdminPageListResult = {
  pages: AdminPageListItem[];
  total: number;
  page: number;
  pageSize: number;
};

export type AdminPageDetail = AdminPageListItem & {
  bio: string | null;
  adminDisabledAt: string | null;
  featuredAt: string | null;
  seoTitle: string | null;
  hideBranding: boolean;
};

export type AdminPageSocialClick = {
  platform: string;
  clicks: number;
  share: number;
};

export type AdminPageAnalytics = InsightsDto & {
  socialClicks: AdminPageSocialClick[];
  totalSocialClicks: number;
};

export type AdminPageAction =
  | "disable"
  | "enable"
  | "feature"
  | "unfeature"
  | "clone"
  | "delete";
