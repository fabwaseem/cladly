import { NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword } from "better-auth/crypto";

import { isAllowedTrackingOrigin } from "@/lib/analytics/guard";
import { auth } from "@/lib/auth";
import { rateLimitByIp } from "@/lib/rate-limit";
import { prisma } from "@/lib/prisma";
import {
  findUserByEmailInsensitive,
  reactivateUser,
} from "@/lib/services/user-lifecycle";

const bodySchema = z.object({
  name: z.string().min(1),
  email: z.email(),
  password: z.string().min(8),
});

async function upsertCredentialPassword(userId: string, password: string) {
  const passwordHash = await hashPassword(password);
  const existing = await prisma.account.findFirst({
    where: { userId, providerId: "credential" },
    select: { id: true },
  });

  if (existing) {
    await prisma.account.update({
      where: { id: existing.id },
      data: { password: passwordHash },
    });
    return;
  }

  await prisma.account.create({
    data: {
      id: crypto.randomUUID(),
      userId,
      providerId: "credential",
      accountId: userId,
      password: passwordHash,
    },
  });
}

export async function POST(request: Request) {
  if (!isAllowedTrackingOrigin(request.headers)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (!rateLimitByIp(request.headers, "reactivate-account", 5, 60_000)) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input." }, { status: 400 });
  }

  const email = parsed.data.email.trim();
  const user = await findUserByEmailInsensitive(email);

  if (!user || user.status !== "deleted") {
    return NextResponse.json(
      { error: "No deleted account found for this email." },
      { status: 404 },
    );
  }

  await reactivateUser(user.id, parsed.data.name);
  await upsertCredentialPassword(user.id, parsed.data.password);

  const signIn = await auth.api.signInEmail({
    body: {
      email,
      password: parsed.data.password,
    },
    asResponse: true,
  });

  if (!signIn.ok) {
    return NextResponse.json(
      { error: "Account restored but sign-in failed. Try logging in." },
      { status: 500 },
    );
  }

  return signIn;
}
