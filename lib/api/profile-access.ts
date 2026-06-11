import "server-only";

import { NextResponse, type NextRequest } from "next/server";

import { resolveOwnedProfile } from "@/lib/services/profile";

export function profileIdFromRequest(request: NextRequest): string | null {
  return request.nextUrl.searchParams.get("profileId");
}

export async function requireOwnedProfile(
  request: NextRequest,
  userId: string,
) {
  const profileId = profileIdFromRequest(request);
  const profile = await resolveOwnedProfile(userId, profileId);

  if (!profile) {
    return {
      profile: null,
      response: NextResponse.json(
        { error: profileId ? "Profile not found" : "No profile yet" },
        { status: 404 },
      ),
    } as const;
  }

  return { profile, response: null } as const;
}

export async function requireOwnedProfileId(
  request: NextRequest,
  userId: string,
) {
  const profileId = profileIdFromRequest(request);
  const profile = await resolveOwnedProfile(userId, profileId);

  if (!profile) {
    return {
      profileId: null,
      response: NextResponse.json(
        { error: profileId ? "Profile not found" : "No profile yet" },
        { status: 404 },
      ),
    } as const;
  }

  return { profileId: profile.id, response: null } as const;
}
