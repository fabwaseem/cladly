import { NextResponse, type NextRequest } from "next/server";

import { serializeBlock } from "@/lib/api/serialize-profile";
import { requireApiSession } from "@/lib/api/auth-guard";
import { canAccessUserProfile } from "@/lib/api/profile-access";
import { upgradeRequiredResponse } from "@/lib/billing/api-response";
import { validateBlockCreateForTier } from "@/lib/billing/validate-profile-update";
import { getBlockMeta, MAX_BLOCKS } from "@/lib/blocks/registry";
import { isBlockType } from "@/lib/blocks/types";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: RouteContext) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const { id } = await params;

  const source = await prisma.block.findFirst({
    where: { id },
    select: {
      id: true,
      type: true,
      config: true,
      enabled: true,
      position: true,
      profileId: true,
      profile: {
        select: {
          userId: true,
          _count: { select: { blocks: true } },
        },
      },
    },
  });

  if (!source) {
    return NextResponse.json({ error: "Block not found" }, { status: 404 });
  }

  if (!(await canAccessUserProfile(session.user.id, source.profile.userId))) {
    return NextResponse.json({ error: "Block not found" }, { status: 404 });
  }

  if (!isBlockType(source.type)) {
    return NextResponse.json({ error: "Unknown block type" }, { status: 400 });
  }

  if (source.profile._count.blocks >= MAX_BLOCKS) {
    return NextResponse.json(
      { error: `You can have at most ${MAX_BLOCKS} blocks` },
      { status: 400 },
    );
  }

  const denied = await validateBlockCreateForTier(session.user.id, source.type);
  if (denied) return upgradeRequiredResponse(denied);

  const meta = getBlockMeta(source.type);

  if (meta.maxPerProfile !== undefined) {
    const existing = await prisma.block.count({
      where: { profileId: source.profileId, type: source.type },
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

  const block = await prisma.$transaction(async (tx) => {
    await tx.block.updateMany({
      where: {
        profileId: source.profileId,
        position: { gt: source.position },
      },
      data: { position: { increment: 1 } },
    });

    return tx.block.create({
      data: {
        profileId: source.profileId,
        type: source.type,
        config: source.config as Prisma.InputJsonValue,
        enabled: source.enabled,
        position: source.position + 1,
      },
    });
  });

  return NextResponse.json({ block: serializeBlock(block) }, { status: 201 });
}
