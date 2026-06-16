import type { AppUploadContext } from "@/lib/uploads/contexts";
import {
  ALLOWED_UPLOAD_MIME_TYPES,
  MAX_UPLOAD_BYTES,
} from "@/lib/uploads/contexts";

export type UploadSignatureResponse = {
  uploadId: string;
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  publicId: string;
  context: AppUploadContext;
};

export type CloudinaryUploadResponse = {
  public_id: string;
  version: number;
  signature: string;
  width: number;
  height: number;
  format: string;
  resource_type: string;
  created_at: string;
  bytes: number;
  type: string;
  url: string;
  secure_url: string;
  original_filename?: string;
};

export function validateUploadFile(file: File) {
  if (!ALLOWED_UPLOAD_MIME_TYPES.includes(file.type as (typeof ALLOWED_UPLOAD_MIME_TYPES)[number])) {
    return "Use a JPEG, PNG, WebP, or GIF image";
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return "Image must be 5 MB or smaller";
  }
  return null;
}

export async function fetchUploadSignature(
  profileId: string,
  context: AppUploadContext,
): Promise<UploadSignatureResponse> {
  const response = await fetch("/api/uploads/signature", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ profileId, context }),
  });

  const data = (await response.json()) as UploadSignatureResponse & {
    error?: string;
  };

  if (!response.ok) {
    throw new Error(data.error ?? "Could not start upload");
  }

  return data;
}

export async function uploadImageToCloudinary(
  file: File | Blob,
  signature: UploadSignatureResponse,
  originalFilename?: string,
): Promise<CloudinaryUploadResponse> {
  const form = new FormData();
  form.append("file", file, originalFilename ?? "upload.jpg");
  form.append("api_key", signature.apiKey);
  form.append("timestamp", String(signature.timestamp));
  form.append("signature", signature.signature);
  form.append("public_id", signature.publicId);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`,
    { method: "POST", body: form },
  );

  const data = (await response.json()) as CloudinaryUploadResponse & {
    error?: { message?: string };
  };

  if (!response.ok) {
    throw new Error(data.error?.message ?? "Cloudinary upload failed");
  }

  return data;
}

export async function completeUpload(
  profileId: string,
  context: AppUploadContext,
  uploadId: string,
  result: CloudinaryUploadResponse,
) {
  const response = await fetch("/api/uploads/complete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      profileId,
      context,
      uploadId,
      publicId: result.public_id,
      url: result.url,
      secureUrl: result.secure_url,
      width: result.width,
      height: result.height,
      bytes: result.bytes,
      format: result.format,
      originalFilename: result.original_filename,
    }),
  });

  const data = (await response.json()) as { url: string; uploadId: string; error?: string };

  if (!response.ok) {
    throw new Error(data.error ?? "Could not finalize upload");
  }

  return data;
}

export async function uploadBlockImage(input: {
  profileId: string;
  file: File | Blob;
  originalFilename?: string;
}) {
  return replaceProfileImage({
    ...input,
    context: "block_asset",
  });
}

export async function removeUpload(
  profileId: string,
  context: Exclude<AppUploadContext, "block_asset">,
) {
  const response = await fetch("/api/uploads/delete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ profileId, context }),
  });

  const data = (await response.json()) as { error?: string };

  if (!response.ok) {
    throw new Error(data.error ?? "Could not remove image");
  }
}

export async function replaceProfileImage(input: {
  profileId: string;
  context: AppUploadContext;
  file: File | Blob;
  originalFilename?: string;
}) {
  const validationError = input.file instanceof File ? validateUploadFile(input.file) : null;
  if (validationError) {
    throw new Error(validationError);
  }

  const signature = await fetchUploadSignature(input.profileId, input.context);
  const uploaded = await uploadImageToCloudinary(
    input.file,
    signature,
    input.originalFilename,
  );
  return completeUpload(
    input.profileId,
    input.context,
    signature.uploadId,
    uploaded,
  );
}
