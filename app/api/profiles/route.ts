import { NextResponse, type NextRequest } from "next/server";

import { requireApiSession } from "@/lib/api/auth-guard";
import { getUserPlanTier } from "@/lib/billing/access";
import { maxPagesForTier } from "@/lib/billing/plans";
import { meetsTier } from "@/lib/billing/tiers";
import {
  serializeProfile,
  serializeProfileSummary,
} from "@/lib/api/serialize-profile";
import { prisma } from "@/lib/prisma";
import {
  isUsernameTaken,
  profileSummarySelect,
  profileWithBlocksInclude,
} from "@/lib/services/profile";
import { isValidSkinId } from "@/lib/skins/registry";
import {
  createAdditionalProfileSchema,
  createProfileSchema,
  defaultDisplayNameFromUsername,
} from "@/lib/validations/profile";

export async function GET(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const profiles = await prisma.profile.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "asc" },
    select: profileSummarySelect,
  });

  return NextResponse.json({
    profiles: profiles.map(serializeProfileSummary),
  });
}

export async function POST(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const body = await request.json();
  const pageCount = await prisma.profile.count({
    where: { userId: session.user.id },
  });

  const isFirstPage = pageCount === 0;

  const parsed = isFirstPage
    ? createProfileSchema.safeParse(body)
    : createAdditionalProfileSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const tier = await getUserPlanTier(session.user.id);

  if (pageCount >= maxPagesForTier(tier)) {
    if (!meetsTier(tier, "business")) {
      return NextResponse.json(
        {
          code: "upgrade_required",
          feature: "additionalPages",
          minimumTier: "business",
          error: "Additional pages require the Business plan.",
        },
        { status: 403 },
      );
    }
  }

  let username: string;
  let displayName: string | undefined;
  let bio: string | undefined;
  let profession: string | null | undefined;
  let professionOther: string | null | undefined;
  let skinId: string | undefined;
  let published: boolean | undefined;

  if (isFirstPage) {
    const data = createProfileSchema.parse(parsed.data);
    username = data.username;
    displayName = data.displayName;
    bio = data.bio;
    profession = data.profession;
    professionOther = data.professionOther;
    skinId = data.skinId;
    published = data.published;
  } else {
    const data = createAdditionalProfileSchema.parse(parsed.data);
    const primary = await prisma.profile.findFirst({
      where: { userId: session.user.id },
      orderBy: { createdAt: "asc" },
      select: { profession: true, professionOther: true },
    });

    username = data.username;
    displayName = defaultDisplayNameFromUsername(data.username);
    bio = undefined;
    profession = primary?.profession ?? null;
    professionOther = primary?.professionOther ?? null;
    skinId = undefined;
    published = data.published ?? false;
  }

  if (skinId && !isValidSkinId(skinId)) {
    return NextResponse.json({ error: "Unknown skin" }, { status: 400 });
  }

  if (await isUsernameTaken(username)) {
    return NextResponse.json(
      { error: "That username is already taken" },
      { status: 409 },
    );
  }

  const profile = await prisma.profile.create({
    data: {
      userId: session.user.id,
      username,
      displayName,
      bio: bio || null,
      profession,
      professionOther,
      skinId: skinId ?? "skin.base",
      published: published ?? true,
    },
    include: profileWithBlocksInclude,
  });

  return NextResponse.json(
    { profile: await serializeProfile(profile) },
    { status: 201 },
  );
}
