import { randomUUID } from "crypto";

import { NextResponse } from "next/server";
import { z } from "zod";

import { validateUploadFile } from "@/lib/api/upload-client";
import { requireAdminApi } from "@/lib/api/admin-guard";
import { buildBlogImageFolder } from "@/lib/cloudinary/blog-upload";
import { destroyImage, uploadImageBuffer } from "@/lib/cloudinary/server";

const deleteSchema = z.object({
  publicId: z
    .string()
    .trim()
    .regex(/^cladly\/blog\/[a-z0-9-]+\/[0-9a-f-]+$/i),
});

export async function POST(request: Request) {
  const { response } = await requireAdminApi(request);
  if (response) return response;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const slug = formData.get("slug");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Missing image file" }, { status: 400 });
    }

    const validationError = validateUploadFile(file);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const folder = buildBlogImageFolder(
      typeof slug === "string" ? slug : undefined,
    );
    const publicId = randomUUID();
    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await uploadImageBuffer(buffer, {
      folder,
      publicId,
    });

    return NextResponse.json({
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
    });
  } catch (error) {
    console.error("[admin/blog/upload-image]", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const { response } = await requireAdminApi(request);
  if (response) return response;

  try {
    const body = deleteSchema.parse(await request.json());
    await destroyImage(body.publicId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid image id" }, { status: 400 });
    }

    console.error("[admin/blog/upload-image/delete]", error);
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}
