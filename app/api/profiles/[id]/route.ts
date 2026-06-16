import { NextResponse, type NextRequest } from "next/server";

import { serializeProfile } from "@/lib/api/serialize-profile";
import { requireApiSession } from "@/lib/api/auth-guard";
import { getAccessibleProfile } from "@/lib/api/profile-access";
import {
  handleBillingError,
  upgradeRequiredResponse,
} from "@/lib/billing/api-response";
import {
  swapPublishProfile,
  validateProfilePublish,
} from "@/lib/billing/plan-limits-enforcement";
import { validateProfileUpdateForTier } from "@/lib/billing/validate-profile-update";
import { prisma } from "@/lib/prisma";
import { syncClearedProfileImageFields } from "@/lib/uploads/lifecycle";
import {
  assertProfileCanPublish,
  profileAdminDisabledResponse,
} from "@/lib/services/profile-moderation";
import {
  isUsernameTaken,
  profileWithBlocksInclude,
} from "@/lib/services/profile";
import { isOwnedCustomSkinId } from "@/lib/services/skin-customization";
import { isValidSkinId } from "@/lib/skins/registry";
import { updateProfileSchema } from "@/lib/validations/profile";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, { params }: RouteContext) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const { id } = await params;
  const profile = await getAccessibleProfile(id, session.user.id);

  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  return NextResponse.json({ profile: await serializeProfile(profile) });
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const { id } = await params;
  const profile = await getAccessibleProfile(id, session.user.id);

  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const parsed = updateProfileSchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const tierDenied = await validateProfileUpdateForTier(
    session.user.id,
    parsed.data,
  );
  if (tierDenied) {
    return upgradeRequiredResponse(tierDenied);
  }

  if (parsed.data.published === true) {
    try {
      assertProfileCanPublish(profile);
    } catch {
      return NextResponse.json(profileAdminDisabledResponse(), { status: 403 });
    }
  }

  if (parsed.data.published === true && parsed.data.replacePublished === true) {
    await swapPublishProfile(session.user.id, profile.id);

    const refreshed = await prisma.profile.findUniqueOrThrow({
      where: { id: profile.id },
      include: profileWithBlocksInclude,
    });

    return NextResponse.json({ profile: await serializeProfile(refreshed) });
  }

  if (parsed.data.published === true) {
    const publishDenied = await validateProfilePublish(
      session.user.id,
      true,
      profile.id,
    );
    if (publishDenied) {
      const billingResponse = handleBillingError(publishDenied);
      if (billingResponse) return billingResponse;
    }
  }

  const {
    username,
    skinId,
    replacePublished: _replacePublished,
    ...rest
  } = parsed.data;

  if (username && (await isUsernameTaken(username, profile.id))) {
    return NextResponse.json(
      { error: "That username is already taken" },
      { status: 409 },
    );
  }

  if (skinId) {
    const validBuiltin = isValidSkinId(skinId);
    const validCustom =
      !validBuiltin && (await isOwnedCustomSkinId(profile.id, skinId));

    if (!validBuiltin && !validCustom) {
      return NextResponse.json({ error: "Unknown skin" }, { status: 400 });
    }
  }

  const updated = await prisma.profile.update({
    where: { id: profile.id },
    data: {
      ...rest,
      ...(username ? { username } : {}),
      ...(skinId ? { skinId } : {}),
    },
    include: profileWithBlocksInclude,
  });

  await syncClearedProfileImageFields(
    profile.id,
    {
      avatarUrl: profile.avatarUrl,
      ogImageUrl: profile.ogImageUrl,
      twitterImageUrl: profile.twitterImageUrl,
      faviconUrl: profile.faviconUrl,
    },
    {
      avatarUrl: updated.avatarUrl,
      ogImageUrl: updated.ogImageUrl,
      twitterImageUrl: updated.twitterImageUrl,
      faviconUrl: updated.faviconUrl,
    },
  );

  return NextResponse.json({ profile: await serializeProfile(updated) });
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const { id } = await params;
  const profile = await getAccessibleProfile(id, session.user.id);

  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  await prisma.profile.delete({ where: { id: profile.id } });

  return NextResponse.json({ success: true });
}
