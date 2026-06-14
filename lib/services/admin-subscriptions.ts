import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import type {
  AdminSubscriptionListItem,
  AdminSubscriptionListResult,
  AdminSubscriptionSortDirection,
  AdminSubscriptionSortField,
  AdminSubscriptionStatus,
} from "@/lib/admin/subscription-types";
import { billingIntervalFromPriceId } from "@/lib/billing/stripe";
import { prisma } from "@/lib/prisma";

export type ListAdminSubscriptionsParams = {
  search?: string;
  plan?: string;
  status?: AdminSubscriptionStatus;
  cancelAtPeriodEnd?: boolean;
  sortBy?: AdminSubscriptionSortField;
  sortDirection?: AdminSubscriptionSortDirection;
  page?: number;
  pageSize?: number;
};

function buildWhere(params: ListAdminSubscriptionsParams): Prisma.SubscriptionWhereInput {
  const where: Prisma.SubscriptionWhereInput = {};

  if (params.plan && params.plan !== "all") {
    where.plan = params.plan as Prisma.EnumPlanTierFilter["equals"];
  }

  if (params.status && params.status !== "all") {
    where.status = params.status as Prisma.EnumSubscriptionStatusFilter["equals"];
  }

  if (params.cancelAtPeriodEnd === true) {
    where.cancelAtPeriodEnd = true;
  }

  if (params.search?.trim()) {
    const q = params.search.trim();
    where.user = {
      OR: [
        { email: { contains: q, mode: "insensitive" } },
        { name: { contains: q, mode: "insensitive" } },
      ],
    };
  }

  return where;
}

function serializeItem(sub: {
  id: string;
  userId: string;
  stripeSubscriptionId: string;
  stripePriceId: string;
  plan: string;
  status: string;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  createdAt: Date;
  user: {
    name: string;
    email: string;
    status: string;
    stripeCustomerId: string | null;
  };
}): AdminSubscriptionListItem {
  let billingInterval: AdminSubscriptionListItem["billingInterval"] = "unknown";
  try {
    billingInterval = billingIntervalFromPriceId(sub.stripePriceId);
  } catch {
    billingInterval = "unknown";
  }

  return {
    id: sub.id,
    userId: sub.userId,
    userName: sub.user.name,
    userEmail: sub.user.email,
    userStatus: sub.user.status,
    plan: sub.plan as AdminSubscriptionListItem["plan"],
    status: sub.status,
    billingInterval,
    stripeSubscriptionId: sub.stripeSubscriptionId,
    stripePriceId: sub.stripePriceId,
    stripeCustomerId: sub.user.stripeCustomerId,
    currentPeriodStart: sub.currentPeriodStart.toISOString(),
    currentPeriodEnd: sub.currentPeriodEnd.toISOString(),
    cancelAtPeriodEnd: sub.cancelAtPeriodEnd,
    createdAt: sub.createdAt.toISOString(),
  };
}

export async function listAdminSubscriptions(
  params: ListAdminSubscriptionsParams,
): Promise<AdminSubscriptionListResult> {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(100, Math.max(10, params.pageSize ?? 20));
  const sortBy = params.sortBy ?? "createdAt";
  const sortDirection = params.sortDirection ?? "desc";
  const where = buildWhere(params);

  const [total, subscriptions] = await Promise.all([
    prisma.subscription.count({ where }),
    prisma.subscription.findMany({
      where,
      orderBy: { [sortBy]: sortDirection },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        user: {
          select: {
            name: true,
            email: true,
            status: true,
            stripeCustomerId: true,
          },
        },
      },
    }),
  ]);

  return {
    subscriptions: subscriptions.map(serializeItem),
    total,
    page,
    pageSize,
  };
}

export async function getAdminSubscriptionById(subscriptionId: string) {
  const sub = await prisma.subscription.findUnique({
    where: { id: subscriptionId },
    include: {
      user: {
        select: {
          name: true,
          email: true,
          status: true,
          stripeCustomerId: true,
        },
      },
    },
  });

  if (!sub) return null;
  return serializeItem(sub);
}
