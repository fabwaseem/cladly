import { NextResponse, type NextRequest } from "next/server";

import { requireApiSession } from "@/lib/api/auth-guard";
import { prisma } from "@/lib/prisma";
import { createLinkSchema } from "@/lib/validations/profile";

const MAX_LINKS = 20;

export async function POST(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
    select: { id: true, _count: { select: { links: true } } },
  });

  if (!profile) {
    return NextResponse.json({ error: "No page found" }, { status: 404 });
  }

  if (profile._count.links >= MAX_LINKS) {
    return NextResponse.json(
      { error: `You can have at most ${MAX_LINKS} links` },
      { status: 400 },
    );
  }

  const parsed = createLinkSchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const link = await prisma.link.create({
    data: {
      profileId: profile.id,
      platform: parsed.data.platform,
      title: parsed.data.title,
      url: parsed.data.url,
      position: profile._count.links,
    },
  });

  return NextResponse.json({ link }, { status: 201 });
}
