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

export type CloudinaryUploadResult = {
  public_id: string;
  secure_url: string;
  url: string;
  width?: number;
  height?: number;
  bytes?: number;
  format?: string;
};

export async function uploadImageBuffer(
  buffer: Buffer,
  options: { folder: string; publicId: string },
): Promise<CloudinaryUploadResult> {
  ensureConfigured();

  return new Promise((resolve, reject) => {
    const upload = cloudinary.uploader.upload_stream(
      {
        folder: options.folder,
        public_id: options.publicId,
        resource_type: "image",
        overwrite: false,
        invalidate: true,
      },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new Error("Cloudinary upload failed"));
          return;
        }

        resolve({
          public_id: result.public_id,
          secure_url: result.secure_url,
          url: result.url,
          width: result.width,
          height: result.height,
          bytes: result.bytes,
          format: result.format,
        });
      },
    );

    upload.end(buffer);
  });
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
