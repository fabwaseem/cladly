import { NextResponse } from "next/server";

import { requireApiSession } from "@/lib/api/auth-guard";
import { getUserAuthMethods } from "@/lib/auth/user-auth-methods";

export async function GET(request: Request) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const methods = await getUserAuthMethods(session.user.id);

  return NextResponse.json(methods);
}
