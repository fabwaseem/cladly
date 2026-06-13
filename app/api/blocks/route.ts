import { NextResponse, type NextRequest } from "next/server";

import { serializeBlock } from "@/lib/api/serialize-profile";
import { requireApiSession } from "@/lib/api/auth-guard";
import { requireOwnedProfileId } from "@/lib/api/profile-access";
import { upgradeRequiredResponse } from "@/lib/billing/api-response";
import { validateBlockCreateForTier } from "@/lib/billing/validate-profile-update";
import { getBlockMeta, MAX_BLOCKS } from "@/lib/blocks/registry";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { createBlockSchema } from "@/lib/validations/blocks";

export async function POST(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const owned = await requireOwnedProfileId(request, session.user.id);
  if (owned.response) return owned.response;

  const profile = await prisma.profile.findUnique({
    where: { id: owned.profileId },
    select: { id: true, _count: { select: { blocks: true } } },
  });

  if (!profile) {
    return NextResponse.json({ error: "No page found" }, { status: 404 });
  }

  if (profile._count.blocks >= MAX_BLOCKS) {
    return NextResponse.json(
      { error: `You can have at most ${MAX_BLOCKS} blocks` },
      { status: 400 },
    );
  }

  const parsed = createBlockSchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const denied = await validateBlockCreateForTier(
    session.user.id,
    parsed.data.type,
  );
  if (denied) return upgradeRequiredResponse(denied);

  const meta = getBlockMeta(parsed.data.type);

  if (meta.maxPerProfile !== undefined) {
    const existing = await prisma.block.count({
      where: { profileId: profile.id, type: parsed.data.type },
    });

    if (existing >= meta.maxPerProfile) {
      return NextResponse.json(
        {
          error:
            meta.maxPerProfile === 1
              ? `You can only have one ${meta.name} block`
              : `You can have at most ${meta.maxPerProfile} ${meta.name} blocks`,
        },
        { status: 400 },
      );
    }
  }

  const block = await prisma.block.create({
    data: {
      profileId: profile.id,
      type: parsed.data.type,
      config: parsed.data.config as Prisma.InputJsonValue,
      position: profile._count.blocks,
    },
  });

  return NextResponse.json({ block: serializeBlock(block) }, { status: 201 });
}
