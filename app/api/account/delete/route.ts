import "server-only";

import { NextResponse } from "next/server";
import { verifyPassword } from "better-auth/crypto";
import { z } from "zod";

import { requireApiSession } from "@/lib/api/auth-guard";
import { prisma } from "@/lib/prisma";
import { softDeleteUser } from "@/lib/services/user-lifecycle";

const bodySchema = z.object({
  password: z.string().optional(),
});

export async function POST(request: Request) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const parsed = bodySchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const credential = await prisma.account.findFirst({
    where: { userId: session.user.id, providerId: "credential" },
    select: { password: true },
  });

  if (credential?.password) {
    if (!parsed.data.password) {
      return NextResponse.json({ error: "Password required." }, { status: 400 });
    }

    const valid = await verifyPassword({
      hash: credential.password,
      password: parsed.data.password,
    });

    if (!valid) {
      return NextResponse.json({ error: "Invalid password." }, { status: 400 });
    }
  }

  await softDeleteUser(session.user.id);

  return NextResponse.json({ ok: true });
}
