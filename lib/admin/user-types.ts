import type { PlanTier } from "@/lib/billing/tiers";
import type { UserStatus } from "@/generated/prisma/client";

export type AdminUserSortField = "createdAt" | "name" | "email" | "plan";
export type AdminUserSortDirection = "asc" | "desc";
export type AdminUserStatusFilter =
  | "all"
  | "active"
  | "banned"
  | "deleted"
  | "unverified";

export type AdminUserListItem = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  role: string;
  plan: PlanTier;
  status: UserStatus;
  banReason: string | null;
  bannedAt: string | null;
  deletedAt: string | null;
  profileCount: number;
  createdAt: string;
  lastLoginIp: string | null;
  providers: string[];
};

export type AdminUserListResult = {
  users: AdminUserListItem[];
  total: number;
  page: number;
  pageSize: number;
};

export type AdminUserProfileSummary = {
  id: string;
  username: string;
  displayName: string | null;
  published: boolean;
  views: number;
  createdAt: string;
};

export type AdminUserSessionItem = {
  id: string;
  createdAt: string;
  expiresAt: string;
  ipAddress: string | null;
  userAgent: string | null;
  impersonatedBy: string | null;
  active: boolean;
};

export type AdminUserSubscriptionItem = {
  id: string;
  plan: PlanTier;
  status: string;
  paddlePriceId: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
};

export type AdminUserActivityItem = {
  id: string;
  type: "ai_credit" | "session";
  label: string;
  detail: string | null;
  createdAt: string;
};

export type AdminUserAiUsageSummary = {
  totalRequests: number;
  totalTokens: number;
  totalCredits: number;
  totalCostUsd: number;
  recentRequests: {
    id: string;
    feature: string;
    model: string;
    status: string;
    totalTokens: number | null;
    estimatedCostUsd: number;
    creditsCharged: number;
    createdAt: string;
  }[];
};

export type AdminUserDetail = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  role: string;
  plan: PlanTier;
  status: UserStatus;
  banReason: string | null;
  banExpires: string | null;
  bannedAt: string | null;
  deletedAt: string | null;
  paddleCustomerId: string | null;
  lastLoginIp: string | null;
  createdAt: string;
  updatedAt: string;
  providers: string[];
  profiles: AdminUserProfileSummary[];
  subscriptions: AdminUserSubscriptionItem[];
  sessions: AdminUserSessionItem[];
  activity: AdminUserActivityItem[];
  aiCredits: {
    used: number;
    purchased: number;
    remaining: number;
    allowance: number;
  } | null;
  aiUsage: AdminUserAiUsageSummary | null;
};

export type AdminUserAction =
  | "ban"
  | "unban"
  | "suspend"
  | "verify"
  | "reset_password"
  | "delete"
  | "revoke_sessions"
  | "transfer"
  | "adjust_ai_credits";

export type AdminBulkAction = "delete" | "ban" | "verify" | "email";
