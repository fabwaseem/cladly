import "server-only";

import type { AppUploadContext } from "@/lib/uploads/contexts";
import { buildUploadFolder } from "@/lib/uploads/contexts";

export function isOwnedPublicId(
  publicId: string,
  userId: string,
  profileId: string,
  context: AppUploadContext,
) {
  const prefix = buildUploadFolder(userId, profileId, context);
  return publicId === prefix || publicId.startsWith(`${prefix}/`);
}
