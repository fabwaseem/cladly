import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import type {
  AdminUserActivityItem,
  AdminUserDetail,
  AdminUserListItem,
  AdminUserListResult,
  AdminUserSortDirection,
  AdminUserSortField,
  AdminUserStatusFilter,
} from "@/lib/admin/user-types";
import { getAiCreditStatus } from "@/lib/billing/ai-credits";
import { prisma } from "@/lib/prisma";
import { getUserAiUsageSummary } from "@/lib/services/admin-ai-usage";

export type ListAdminUsersParams = {
  search?: string;
  role?: string;
  plan?: string;
  status?: AdminUserStatusFilter;
  sortBy?: AdminUserSortField;
  sortDirection?: AdminUserSortDirection;
  page?: number;
  pageSize?: number;
};

function buildWhere(params: ListAdminUsersParams): Prisma.UserWhereInput {
  const where: Prisma.UserWhereInput = {};

  if (params.search?.trim()) {
    const q = params.search.trim();
    where.OR = [
      { email: { contains: q, mode: "insensitive" } },
      { name: { contains: q, mode: "insensitive" } },
    ];
  }

  if (params.role && params.role !== "all") {
    where.role = params.role;
  }

  if (params.plan && params.plan !== "all") {
    where.plan = params.plan as Prisma.EnumPlanTierFilter["equals"];
  }

  switch (params.status) {
    case "banned":
      where.status = "banned";
      break;
    case "deleted":
      where.status = "deleted";
      break;
    case "unverified":
      where.emailVerified = false;
      where.status = { not: "deleted" };
      break;
    case "active":
      where.status = "active";
      where.emailVerified = true;
      break;
    default:
      break;
  }

  return where;
}

function serializeListItem(
  user: {
    id: string;
    name: string;
    email: string;
    emailVerified: boolean;
    role: string;
    plan: string;
    status: string;
    banReason: string | null;
    bannedAt: Date | null;
    deletedAt: Date | null;
    createdAt: Date;
    lastLoginIp: string | null;
    accounts: { providerId: string }[];
    _count: { profiles: number };
  },
): AdminUserListItem {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    emailVerified: user.emailVerified,
    role: user.role,
    plan: user.plan as AdminUserListItem["plan"],
    status: user.status as AdminUserListItem["status"],
    banReason: user.banReason,
    bannedAt: user.bannedAt?.toISOString() ?? null,
    deletedAt: user.deletedAt?.toISOString() ?? null,
    profileCount: user._count.profiles,
    createdAt: user.createdAt.toISOString(),
    lastLoginIp: user.lastLoginIp,
    providers: user.accounts.map((a) => a.providerId),
  };
}

export async function listAdminUsers(
  params: ListAdminUsersParams,
): Promise<AdminUserListResult> {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(100, Math.max(10, params.pageSize ?? 20));
  const sortBy = params.sortBy ?? "createdAt";
  const sortDirection = params.sortDirection ?? "desc";
  const where = buildWhere(params);

  const [total, users] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: { [sortBy]: sortDirection },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        name: true,
        email: true,
        emailVerified: true,
        role: true,
        plan: true,
        status: true,
        banReason: true,
        bannedAt: true,
        deletedAt: true,
        createdAt: true,
        lastLoginIp: true,
        accounts: { select: { providerId: true } },
        _count: { select: { profiles: true } },
      },
    }),
  ]);

  return {
    users: users.map(serializeListItem),
    total,
    page,
    pageSize,
  };
}

export async function getAdminUsersForExport(
  params: Omit<ListAdminUsersParams, "page" | "pageSize">,
) {
  const where = buildWhere(params);
  const sortBy = params.sortBy ?? "createdAt";
  const sortDirection = params.sortDirection ?? "desc";

  return prisma.user.findMany({
    where,
    orderBy: { [sortBy]: sortDirection },
    take: 10_000,
    select: {
      id: true,
      name: true,
      email: true,
      emailVerified: true,
      role: true,
      plan: true,
      status: true,
      banReason: true,
      bannedAt: true,
      deletedAt: true,
      createdAt: true,
      lastLoginIp: true,
      accounts: { select: { providerId: true } },
      _count: { select: { profiles: true } },
    },
  });
}

export async function getAdminUserDetail(userId: string): Promise<AdminUserDetail | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      accounts: { select: { providerId: true } },
      profiles: {
        select: {
          id: true,
          username: true,
          displayName: true,
          published: true,
          views: true,
          createdAt: true,
        },
        orderBy: { createdAt: "asc" },
      },
      subscriptions: { orderBy: { createdAt: "desc" } },
      sessions: { orderBy: { createdAt: "desc" }, take: 50 },
      aiCreditBalance: true,
    },
  });

  if (!user) return null;

  const aiEvents = await prisma.aiCreditEvent.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 30,
  });

  const aiUsage = await getUserAiUsageSummary(userId);
  const aiCreditStatus = await getAiCreditStatus(userId);

  const now = new Date();
  const activity: AdminUserActivityItem[] = [
    ...aiEvents.map((event) => ({
      id: event.id,
      type: "ai_credit" as const,
      label: `AI: ${event.feature}`,
      detail: `${event.cost} credits`,
      createdAt: event.createdAt.toISOString(),
    })),
    ...user.sessions.slice(0, 20).map((session) => ({
      id: session.id,
      type: "session" as const,
      label: "Login session",
      detail: session.ipAddress,
      createdAt: session.createdAt.toISOString(),
    })),
  ]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 40);

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    emailVerified: user.emailVerified,
    image: user.image,
    role: user.role,
    plan: user.plan,
    status: user.status,
    banReason: user.banReason,
    banExpires: user.banExpires?.toISOString() ?? null,
    bannedAt: user.bannedAt?.toISOString() ?? null,
    deletedAt: user.deletedAt?.toISOString() ?? null,
    paddleCustomerId: user.paddleCustomerId,
    lastLoginIp: user.lastLoginIp,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
    providers: user.accounts.map((a) => a.providerId),
    profiles: user.profiles.map((p) => ({
      id: p.id,
      username: p.username,
      displayName: p.displayName,
      published: p.published,
      views: p.views,
      createdAt: p.createdAt.toISOString(),
    })),
    subscriptions: user.subscriptions.map((s) => ({
      id: s.id,
      plan: s.plan,
      status: s.status,
      paddlePriceId: s.paddlePriceId,
      currentPeriodStart: s.currentPeriodStart.toISOString(),
      currentPeriodEnd: s.currentPeriodEnd.toISOString(),
      cancelAtPeriodEnd: s.cancelAtPeriodEnd,
    })),
    sessions: user.sessions.map((s) => ({
      id: s.id,
      createdAt: s.createdAt.toISOString(),
      expiresAt: s.expiresAt.toISOString(),
      ipAddress: s.ipAddress,
      userAgent: s.userAgent,
      impersonatedBy: s.impersonatedBy,
      active: s.expiresAt > now,
    })),
    activity,
    aiCredits: {
      used: aiCreditStatus.used,
      purchased: aiCreditStatus.purchased,
      remaining: aiCreditStatus.remaining,
      allowance: aiCreditStatus.allowance,
    },
    aiUsage: aiUsage.totalRequests > 0 ? aiUsage : null,
  };
}

export async function transferUserProfiles(fromUserId: string, toUserId: string) {
  if (fromUserId === toUserId) {
    throw new Error("Cannot transfer pages to the same user.");
  }

  const [from, to] = await Promise.all([
    prisma.user.findUnique({ where: { id: fromUserId }, select: { id: true } }),
    prisma.user.findUnique({ where: { id: toUserId }, select: { id: true } }),
  ]);

  if (!from || !to) {
    throw new Error("User not found.");
  }

  const result = await prisma.profile.updateMany({
    where: { userId: fromUserId },
    data: { userId: toUserId },
  });

  return { transferred: result.count };
}
