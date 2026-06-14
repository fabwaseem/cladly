import "server-only";

import { NextResponse } from "next/server";

import { isVerifiedAdmin } from "@/lib/admin/admin-access";
import { requireApiSession } from "@/lib/api/auth-guard";

export async function requireAdminApi(request: Request) {
  const { session, response } = await requireApiSession(request);

  if (!session) {
    return { session: null, response } as const;
  }

  const allowed = await isVerifiedAdmin(session.user.id);

  if (!allowed) {
    return {
      session: null,
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    } as const;
  }

  return { session, response: null } as const;
}
