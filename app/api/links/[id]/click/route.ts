import { after, NextResponse, type NextRequest } from "next/server";

import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const link = await prisma.link.findFirst({
    where: { id, enabled: true, profile: { published: true } },
    select: { url: true },
  });

  if (!link) {
    return NextResponse.redirect(
      new URL("/", process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
    );
  }

  after(async () => {
    await prisma.link.update({
      where: { id },
      data: { clicks: { increment: 1 } },
    });
  });

  return NextResponse.redirect(link.url, { status: 302 });
}
