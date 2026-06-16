import { NextResponse } from "next/server";
import { z } from "zod";

import { requireApiSession } from "@/lib/api/auth-guard";
import { getAccessibleProfile } from "@/lib/api/profile-access";
import { isCloudinaryConfigured } from "@/lib/cloudinary/config";
import { activateUpload } from "@/lib/uploads/lifecycle";
import { isAppUploadContext } from "@/lib/uploads/contexts";
import { isOwnedPublicId } from "@/lib/uploads/ownership";

const bodySchema = z.object({
  profileId: z.string().min(1),
  context: z.string().min(1),
  uploadId: z.string().min(1),
  publicId: z.string().min(1),
  url: z.string().url(),
  secureUrl: z.string().url().optional(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  bytes: z.number().int().positive().optional(),
  format: z.string().optional(),
  originalFilename: z.string().optional(),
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
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request" },
      { status: 400 },
    );
  }

  const { profileId, context, uploadId, publicId, ...cloudinary } = parsed.data;
  if (!isAppUploadContext(context)) {
    return NextResponse.json({ error: "Invalid upload context" }, { status: 400 });
  }

  const profile = await getAccessibleProfile(profileId, session.user.id);
  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  if (!isOwnedPublicId(publicId, session.user.id, profileId, context)) {
    return NextResponse.json({ error: "Invalid upload" }, { status: 403 });
  }

  try {
    const result = await activateUpload({
      userId: session.user.id,
      profileId,
      context,
      uploadId,
      cloudinary: {
        publicId,
        url: cloudinary.url,
        secureUrl: cloudinary.secureUrl,
        width: cloudinary.width,
        height: cloudinary.height,
        bytes: cloudinary.bytes,
        format: cloudinary.format,
        originalFilename: cloudinary.originalFilename,
      },
    });

    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not complete upload";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
