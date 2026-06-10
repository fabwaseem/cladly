import { NextResponse, type NextRequest } from "next/server";

import { requireApiSession } from "@/lib/api/auth-guard";
import { prisma } from "@/lib/prisma";
import { updateLinkSchema } from "@/lib/validations/profile";

type RouteContext = { params: Promise<{ id: string }> };

async function findOwnedLink(linkId: string, userId: string) {
  return prisma.link.findFirst({
    where: { id: linkId, profile: { userId } },
    select: { id: true },
  });
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const { id } = await params;
  const owned = await findOwnedLink(id, session.user.id);

  if (!owned) {
    return NextResponse.json({ error: "Link not found" }, { status: 404 });
  }

  const parsed = updateLinkSchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const link = await prisma.link.update({
    where: { id },
    data: parsed.data,
  });

  return NextResponse.json({ link });
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const { id } = await params;
  const owned = await findOwnedLink(id, session.user.id);

  if (!owned) {
    return NextResponse.json({ error: "Link not found" }, { status: 404 });
  }

  await prisma.link.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
