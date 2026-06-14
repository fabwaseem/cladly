import { NextResponse } from "next/server";
import { z } from "zod";

import { restrictionTypeFromUser } from "@/lib/auth/account-restriction-status";
import { prisma } from "@/lib/prisma";
import { rateLimitByIp } from "@/lib/rate-limit";

const QuerySchema = z.object({
  email: z.string().email(),
});

export async function GET(request: Request) {
  if (!rateLimitByIp(request.headers, "account-restriction", 20, 60_000)) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  const parsed = QuerySchema.safeParse({
    email: new URL(request.url).searchParams.get("email"),
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid email." }, { status: 400 });
  }

  const user = await prisma.user.findFirst({
    where: {
      email: { equals: parsed.data.email, mode: "insensitive" },
    },
    select: {
      status: true,
      banExpires: true,
      banReason: true,
    },
  });

  if (!user || user.status !== "banned") {
    return NextResponse.json({ restricted: false });
  }

  const banExpiresIso = user.banExpires?.toISOString() ?? null;
  const expired =
    banExpiresIso && new Date(banExpiresIso).getTime() < Date.now();

  if (expired) {
    return NextResponse.json({ restricted: false });
  }

  return NextResponse.json({
    restricted: true,
    type: restrictionTypeFromUser(user),
    banExpires: banExpiresIso,
    banReason: user.banReason,
  });
}
