import type { UploadContext } from "@/generated/prisma/client";

export const PROFILE_UPLOAD_CONTEXTS = [
  "avatar",
  "seo_og",
  "seo_twitter",
  "favicon",
] as const;

export const UPLOAD_CONTEXTS = [...PROFILE_UPLOAD_CONTEXTS, "block_asset"] as const;

export type ProfileUploadContext = (typeof PROFILE_UPLOAD_CONTEXTS)[number];
export type AppUploadContext = (typeof UPLOAD_CONTEXTS)[number];

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export const ALLOWED_UPLOAD_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

export function isAppUploadContext(value: string): value is AppUploadContext {
  return (UPLOAD_CONTEXTS as readonly string[]).includes(value);
}

export function isProfileUploadContext(
  value: AppUploadContext,
): value is ProfileUploadContext {
  return (PROFILE_UPLOAD_CONTEXTS as readonly string[]).includes(value);
}

export function buildUploadFolder(
  userId: string,
  profileId: string,
  context: AppUploadContext,
) {
  return `cladly/${userId}/${profileId}/${context}`;
}

export function buildUploadPublicId(
  userId: string,
  profileId: string,
  context: AppUploadContext,
  id: string,
) {
  return `${buildUploadFolder(userId, profileId, context)}/${id}`;
}

export function profileUrlFieldForContext(
  context: ProfileUploadContext,
): "avatarUrl" | "ogImageUrl" | "twitterImageUrl" | "faviconUrl" {
  switch (context) {
    case "avatar":
      return "avatarUrl";
    case "seo_og":
      return "ogImageUrl";
    case "seo_twitter":
      return "twitterImageUrl";
    case "favicon":
      return "faviconUrl";
  }
}

export function transformationForContext(context: AppUploadContext): string {
  switch (context) {
    case "avatar":
      return "c_fill,w_400,h_400,g_face";
    case "favicon":
      return "c_fill,w_192,h_192";
    case "seo_og":
    case "seo_twitter":
      return "c_limit,w_1200,h_630";
    case "block_asset":
      return "c_limit,w_2000,h_2000";
  }
}

export function toPrismaUploadContext(context: AppUploadContext): UploadContext {
  return context;
}
