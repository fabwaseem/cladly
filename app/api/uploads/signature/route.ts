import { randomUUID } from "node:crypto";

import { NextResponse } from "next/server";
import { z } from "zod";

import { requireApiSession } from "@/lib/api/auth-guard";
import { getAccessibleProfile } from "@/lib/api/profile-access";
import { isCloudinaryConfigured } from "@/lib/cloudinary/config";
import { signUpload } from "@/lib/cloudinary/server";
import {
  buildUploadFolder,
  buildUploadPublicId,
  isAppUploadContext,
} from "@/lib/uploads/contexts";
import { createPendingUpload } from "@/lib/uploads/lifecycle";

const bodySchema = z.object({
  profileId: z.string().min(1),
  context: z.string().min(1),
});

export async function POST(request: Request) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      { error: "Image uploads are not configured" },
      { status: 503 },
    );
  }

  const parsed = bodySchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { profileId, context } = parsed.data;
  if (!isAppUploadContext(context)) {
    return NextResponse.json({ error: "Invalid upload context" }, { status: 400 });
  }

  const profile = await getAccessibleProfile(profileId, session.user.id);
  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const uploadId = randomUUID();
  const folder = buildUploadFolder(session.user.id, profileId, context);
  const publicId = buildUploadPublicId(
    session.user.id,
    profileId,
    context,
    uploadId,
  );

  const pending = await createPendingUpload({
    userId: session.user.id,
    profileId,
    context,
    publicId,
    folder,
  });

  const signed = signUpload({
    publicId,
  });

  return NextResponse.json({
    uploadId: pending.id,
    cloudName: signed.cloudName,
    apiKey: signed.apiKey,
    timestamp: signed.timestamp,
    signature: signed.signature,
    publicId: signed.publicId,
    context,
  });
}
