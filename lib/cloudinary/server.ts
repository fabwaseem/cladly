import "server-only";

import { v2 as cloudinary } from "cloudinary";

import {
  getCloudinaryApiKey,
  getCloudinaryApiSecret,
  getCloudinaryCloudName,
  isCloudinaryConfigured,
} from "@/lib/cloudinary/config";

function ensureConfigured() {
  if (!isCloudinaryConfigured()) {
    throw new Error("Cloudinary is not configured");
  }

  cloudinary.config({
    cloud_name: getCloudinaryCloudName(),
    api_key: getCloudinaryApiKey(),
    api_secret: getCloudinaryApiSecret(),
    secure: true,
  });
}

export type SignUploadParams = {
  publicId: string;
};

/** Signs upload params for direct browser → Cloudinary uploads. Only the API secret stays server-side. */
export function signUpload({ publicId }: SignUploadParams) {
  ensureConfigured();

  const timestamp = Math.round(Date.now() / 1000);
  const params: Record<string, string | number> = {
    timestamp,
    public_id: publicId,
  };

  const signature = cloudinary.utils.api_sign_request(
    params,
    getCloudinaryApiSecret(),
  );

  return {
    cloudName: getCloudinaryCloudName(),
    apiKey: getCloudinaryApiKey(),
    timestamp,
    signature,
    publicId,
  };
}

export async function destroyImage(publicId: string) {
  ensureConfigured();

  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
      invalidate: true,
    });
    return result;
  } catch (error) {
    console.error("[cloudinary] destroy failed", { publicId, error });
    throw error;
  }
}
