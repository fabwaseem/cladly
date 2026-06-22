import "server-only";

import { NextResponse } from "next/server";

import { requireApiSession } from "@/lib/api/auth-guard";
import { softDeleteUser } from "@/lib/services/user-lifecycle";

export async function POST(request: Request) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  await softDeleteUser(session.user.id);

  return NextResponse.json({ ok: true });
}
