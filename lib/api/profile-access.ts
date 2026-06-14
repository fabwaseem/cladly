import "server-only";

import { NextResponse, type NextRequest } from "next/server";

import { isVerifiedAdmin } from "@/lib/admin/admin-access";
import { prisma } from "@/lib/prisma";
import {
  getProfileForUser,
  profileWithBlocksInclude,
  resolveOwnedProfile,
  type ProfileWithBlocks,
} from "@/lib/services/profile";

export function profileIdFromRequest(request: NextRequest): string | null {
  return request.nextUrl.searchParams.get("profileId");
}

export async function canAccessUserProfile(
  accessorUserId: string,
  profileOwnerUserId: string,
) {
  if (accessorUserId === profileOwnerUserId) return true;
  return isVerifiedAdmin(accessorUserId);
}

export async function getAccessibleProfile(
  profileId: string,
  accessorUserId: string,
): Promise<ProfileWithBlocks | null> {
  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
    include: profileWithBlocksInclude,
  });

  if (!profile) return null;
  if (!(await canAccessUserProfile(accessorUserId, profile.userId))) {
    return null;
  }

  return profile;
}

function profileNotFoundResponse() {
  return NextResponse.json({ error: "Profile not found" }, { status: 404 });
}

export async function requireAccessibleProfileById(
  profileId: string,
  accessorUserId: string,
) {
  const profile = await getAccessibleProfile(profileId, accessorUserId);

  if (!profile) {
    return { profile: null, response: profileNotFoundResponse() } as const;
  }

  return { profile, response: null } as const;
}

export async function requireOwnedProfile(
  request: NextRequest,
  userId: string,
) {
  const profileId = profileIdFromRequest(request);

  if (profileId) {
    return requireAccessibleProfileById(profileId, userId);
  }

  const profile = await getProfileForUser(userId);

  if (!profile) {
    return {
      profile: null,
      response: NextResponse.json({ error: "No profile yet" }, { status: 404 }),
    } as const;
  }

  return { profile, response: null } as const;
}

export async function requireOwnedProfileId(
  request: NextRequest,
  userId: string,
) {
  const profileId = profileIdFromRequest(request);

  if (profileId) {
    const result = await requireAccessibleProfileById(profileId, userId);
    if (result.response) {
      return { profileId: null, response: result.response } as const;
    }
    return { profileId: result.profile.id, response: null } as const;
  }

  const profile = await resolveOwnedProfile(userId, null);

  if (!profile) {
    return {
      profileId: null,
      response: NextResponse.json({ error: "No profile yet" }, { status: 404 }),
    } as const;
  }

  return { profileId: profile.id, response: null } as const;
}

export async function findAccessibleBlock(
  blockId: string,
  accessorUserId: string,
) {
  const block = await prisma.block.findFirst({
    where: { id: blockId },
    select: {
      id: true,
      type: true,
      profile: { select: { userId: true } },
    },
  });

  if (!block) return null;
  if (!(await canAccessUserProfile(accessorUserId, block.profile.userId))) {
    return null;
  }

  return { id: block.id, type: block.type };
}
