import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import type {
  AdminPageDetail,
  AdminPageListItem,
  AdminPageListResult,
  AdminPageSortDirection,
  AdminPageSortField,
  AdminPageStatusFilter,
} from "@/lib/admin/page-types";
import { prisma } from "@/lib/prisma";

export type ListAdminPagesParams = {
  search?: string;
  status?: AdminPageStatusFilter;
  sortBy?: AdminPageSortField;
  sortDirection?: AdminPageSortDirection;
  page?: number;
  pageSize?: number;
};

function buildWhere(params: ListAdminPagesParams): Prisma.ProfileWhereInput {
  const where: Prisma.ProfileWhereInput = {};

  if (params.search?.trim()) {
    const q = params.search.trim();
    where.OR = [
      { username: { contains: q, mode: "insensitive" } },
      { displayName: { contains: q, mode: "insensitive" } },
      { user: { email: { contains: q, mode: "insensitive" } } },
      { user: { name: { contains: q, mode: "insensitive" } } },
    ];
  }

  switch (params.status) {
    case "published":
      where.published = true;
      where.adminDisabled = false;
      break;
    case "draft":
      where.published = false;
      where.adminDisabled = false;
      break;
    case "disabled":
      where.adminDisabled = true;
      break;
    case "featured":
      where.featured = true;
      break;
    default:
      break;
  }

  return where;
}

function serializeListItem(
  profile: {
    id: string;
    username: string;
    displayName: string | null;
    userId: string;
    profileType: string;
    skinId: string;
    published: boolean;
    adminDisabled: boolean;
    featured: boolean;
    views: number;
    createdAt: Date;
    updatedAt: Date;
    user: { name: string; email: string; status: string };
    _count: { blocks: number; linkClicks: number };
  },
): AdminPageListItem {
  return {
    id: profile.id,
    username: profile.username,
    displayName: profile.displayName,
    userId: profile.userId,
    userName: profile.user.name,
    userEmail: profile.user.email,
    userStatus: profile.user.status,
    profileType: profile.profileType,
    skinId: profile.skinId,
    published: profile.published,
    adminDisabled: profile.adminDisabled,
    featured: profile.featured,
    views: profile.views,
    blockCount: profile._count.blocks,
    clickCount: profile._count.linkClicks,
    createdAt: profile.createdAt.toISOString(),
    updatedAt: profile.updatedAt.toISOString(),
  };
}

export async function listAdminPages(
  params: ListAdminPagesParams,
): Promise<AdminPageListResult> {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(100, Math.max(10, params.pageSize ?? 20));
  const sortBy = params.sortBy ?? "createdAt";
  const sortDirection = params.sortDirection ?? "desc";
  const where = buildWhere(params);

  const [total, profiles] = await Promise.all([
    prisma.profile.count({ where }),
    prisma.profile.findMany({
      where,
      orderBy: { [sortBy]: sortDirection },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        user: { select: { name: true, email: true, status: true } },
        _count: { select: { blocks: true, linkClicks: true } },
      },
    }),
  ]);

  return {
    pages: profiles.map(serializeListItem),
    total,
    page,
    pageSize,
  };
}

export async function getAdminPageById(
  profileId: string,
): Promise<AdminPageDetail | null> {
  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
    include: {
      user: { select: { name: true, email: true, status: true } },
      _count: { select: { blocks: true, linkClicks: true } },
    },
  });

  if (!profile) return null;

  return {
    ...serializeListItem(profile),
    bio: profile.bio,
    adminDisabledAt: profile.adminDisabledAt?.toISOString() ?? null,
    featuredAt: profile.featuredAt?.toISOString() ?? null,
    seoTitle: profile.seoTitle,
    hideBranding: profile.hideBranding,
  };
}
