import { NextResponse, type NextRequest } from "next/server";

import { serializeBlock } from "@/lib/api/serialize-profile";
import { requireApiSession } from "@/lib/api/auth-guard";
import { isBlockType } from "@/lib/blocks/types";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { blockConfigSchemas, updateBlockSchema } from "@/lib/validations/blocks";

type RouteContext = { params: Promise<{ id: string }> };

async function findOwnedBlock(blockId: string, userId: string) {
  return prisma.block.findFirst({
    where: { id: blockId, profile: { userId } },
    select: { id: true, type: true },
  });
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const { id } = await params;
  const owned = await findOwnedBlock(id, session.user.id);

  if (!owned) {
    return NextResponse.json({ error: "Block not found" }, { status: 404 });
  }

  const parsed = updateBlockSchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const data: { enabled?: boolean; config?: Prisma.InputJsonValue } = {};

  if (parsed.data.enabled !== undefined) {
    data.enabled = parsed.data.enabled;
  }

  if (parsed.data.config !== undefined) {
    if (!isBlockType(owned.type)) {
      return NextResponse.json({ error: "Unknown block type" }, { status: 400 });
    }

    const configParsed = blockConfigSchemas[owned.type].safeParse(
      parsed.data.config,
    );

    if (!configParsed.success) {
      return NextResponse.json(
        { error: configParsed.error.issues[0]?.message ?? "Invalid block settings" },
        { status: 400 },
      );
    }

    data.config = configParsed.data as Prisma.InputJsonValue;
  }

  const block = await prisma.block.update({ where: { id }, data });

  return NextResponse.json({ block: serializeBlock(block) });
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const { id } = await params;
  const owned = await findOwnedBlock(id, session.user.id);

  if (!owned) {
    return NextResponse.json({ error: "Block not found" }, { status: 404 });
  }

  await prisma.block.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
