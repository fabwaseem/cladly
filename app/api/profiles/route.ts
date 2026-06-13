import { NextResponse, type NextRequest } from "next/server";

import { requireApiSession } from "@/lib/api/auth-guard";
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
import { createProfileSchema } from "@/lib/validations/profile";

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

  const parsed = createProfileSchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const {
    username,
    displayName,
    bio,
    profession,
    professionOther,
    skinId,
    published,
  } = parsed.data;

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
