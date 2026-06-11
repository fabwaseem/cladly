import { NextResponse, type NextRequest } from "next/server";

import { requireApiSession } from "@/lib/api/auth-guard";
import { requireOwnedProfileId } from "@/lib/api/profile-access";
import { prisma } from "@/lib/prisma";
import { reorderBlocksSchema } from "@/lib/validations/blocks";

export async function POST(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const owned = await requireOwnedProfileId(request, session.user.id);
  if (owned.response) return owned.response;

  const profile = await prisma.profile.findUnique({
    where: { id: owned.profileId },
    select: { id: true },
  });

  if (!profile) {
    return NextResponse.json({ error: "No page found" }, { status: 404 });
  }

  const parsed = reorderBlocksSchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const { ids } = parsed.data;

  const ownedBlocks = await prisma.block.findMany({
    where: { profileId: profile.id },
    select: { id: true },
  });
  const ownedIds = new Set(ownedBlocks.map((block) => block.id));

  if (ids.length !== ownedIds.size || !ids.every((id) => ownedIds.has(id))) {
    return NextResponse.json(
      { error: "Block list does not match your page" },
      { status: 400 },
    );
  }

  await prisma.$transaction(
    ids.map((id, position) =>
      prisma.block.update({ where: { id }, data: { position } }),
    ),
  );

  return NextResponse.json({ success: true });
}
