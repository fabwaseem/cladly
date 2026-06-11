import { NextResponse, type NextRequest } from "next/server";

import { requireApiSession } from "@/lib/api/auth-guard";
import { serializeProfile } from "@/lib/api/serialize-profile";
import { prisma } from "@/lib/prisma";
import { getProfileForUser, isUsernameTaken } from "@/lib/services/profile";
import { isValidSkinId } from "@/lib/skins/registry";
import {
  createProfileSchema,
  updateProfileSchema,
} from "@/lib/validations/profile";

export async function GET(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const profile = await getProfileForUser(session.user.id);

  return NextResponse.json({
    profile: profile ? serializeProfile(profile) : null,
  });
}

export async function POST(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const existing = await prisma.profile.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });

  if (existing) {
    return NextResponse.json(
      { error: "You already have a page" },
      { status: 409 },
    );
  }

  const parsed = createProfileSchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const { username, displayName, bio, profession, professionOther } = parsed.data;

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
      published: true,
    },
    include: { blocks: { orderBy: { position: "asc" } } },
  });

  return NextResponse.json(
    { profile: serializeProfile(profile) },
    { status: 201 },
  );
}

export async function PATCH(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });

  if (!profile) {
    return NextResponse.json({ error: "No page found" }, { status: 404 });
  }

  const parsed = updateProfileSchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const { username, skinId, ...rest } = parsed.data;

  if (username && (await isUsernameTaken(username, session.user.id))) {
    return NextResponse.json(
      { error: "That username is already taken" },
      { status: 409 },
    );
  }

  if (skinId && !isValidSkinId(skinId)) {
    return NextResponse.json({ error: "Unknown skin" }, { status: 400 });
  }

  const updated = await prisma.profile.update({
    where: { id: profile.id },
    data: {
      ...rest,
      ...(username ? { username } : {}),
      ...(skinId ? { skinId } : {}),
    },
    include: { blocks: { orderBy: { position: "asc" } } },
  });

  return NextResponse.json({ profile: serializeProfile(updated) });
}
