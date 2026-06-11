import { NextResponse, type NextRequest } from "next/server";

import { requireApiSession } from "@/lib/api/auth-guard";
import { isUsernameTaken } from "@/lib/services/profile";
import { usernameSchema } from "@/lib/validations/profile";

export async function GET(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const raw = request.nextUrl.searchParams.get("username") ?? "";
  const excludeProfileId =
    request.nextUrl.searchParams.get("excludeProfileId") ?? undefined;
  const parsed = usernameSchema.safeParse(raw);

  if (!parsed.success) {
    return NextResponse.json({
      available: false,
      reason: parsed.error.issues[0]?.message ?? "Invalid username",
    });
  }

  const taken = await isUsernameTaken(parsed.data, excludeProfileId);

  return NextResponse.json({
    available: !taken,
    reason: taken ? "That username is already taken" : null,
  });
}
