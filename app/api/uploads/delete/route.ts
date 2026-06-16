import { NextResponse } from "next/server";
import { z } from "zod";

import { requireApiSession } from "@/lib/api/auth-guard";
import { getAccessibleProfile } from "@/lib/api/profile-access";
import { removeActiveUpload } from "@/lib/uploads/lifecycle";
import { isAppUploadContext, isProfileUploadContext } from "@/lib/uploads/contexts";

const bodySchema = z.object({
  profileId: z.string().min(1),
  context: z.string().min(1),
});

export async function POST(request: Request) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const parsed = bodySchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { profileId, context } = parsed.data;
  if (!isAppUploadContext(context) || !isProfileUploadContext(context)) {
    return NextResponse.json({ error: "Invalid upload context" }, { status: 400 });
  }

  const profile = await getAccessibleProfile(profileId, session.user.id);
  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const result = await removeActiveUpload(profileId, context);
  return NextResponse.json(result);
}
