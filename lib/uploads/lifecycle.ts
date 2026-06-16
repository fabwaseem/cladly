import "server-only";

import type { UploadContext } from "@/generated/prisma/client";

import { destroyImage } from "@/lib/cloudinary/server";
import { prisma } from "@/lib/prisma";
import type { AppUploadContext, ProfileUploadContext } from "@/lib/uploads/contexts";
import {
  isProfileUploadContext,
  profileUrlFieldForContext,
  toPrismaUploadContext,
} from "@/lib/uploads/contexts";

export type CloudinaryUploadResult = {
  publicId: string;
  url: string;
  secureUrl?: string;
  width?: number;
  height?: number;
  bytes?: number;
  format?: string;
  originalFilename?: string;
  mimeType?: string;
};

export async function getActiveUpload(profileId: string, context: UploadContext) {
  return prisma.upload.findFirst({
    where: { profileId, context, status: "active" },
    orderBy: { createdAt: "desc" },
  });
}

export async function createPendingUpload(input: {
  userId: string;
  profileId: string;
  context: AppUploadContext;
  publicId: string;
  folder: string;
}) {
  return prisma.upload.create({
    data: {
      userId: input.userId,
      profileId: input.profileId,
      context: toPrismaUploadContext(input.context),
      status: "pending",
      publicId: input.publicId,
      folder: input.folder,
    },
  });
}

export async function activateUpload(input: {
  userId: string;
  profileId: string;
  context: AppUploadContext;
  uploadId: string;
  cloudinary: CloudinaryUploadResult;
}) {
  const prismaContext = toPrismaUploadContext(input.context);
  const url = input.cloudinary.secureUrl || input.cloudinary.url;

  if (!isProfileUploadContext(input.context)) {
    const pending = await prisma.upload.findFirst({
      where: {
        id: input.uploadId,
        userId: input.userId,
        profileId: input.profileId,
        context: prismaContext,
        status: "pending",
      },
    });

    if (!pending || pending.publicId !== input.cloudinary.publicId) {
      throw new Error("Upload not found or public ID mismatch");
    }

    const active = await prisma.upload.update({
      where: { id: pending.id },
      data: {
        status: "active",
        url,
        secureUrl: input.cloudinary.secureUrl ?? url,
        width: input.cloudinary.width,
        height: input.cloudinary.height,
        bytes: input.cloudinary.bytes,
        format: input.cloudinary.format,
        originalFilename: input.cloudinary.originalFilename,
        mimeType: input.cloudinary.mimeType,
      },
    });

    return { url, uploadId: active.id };
  }

  const urlField = profileUrlFieldForContext(input.context);

  const pending = await prisma.upload.findFirst({
    where: {
      id: input.uploadId,
      userId: input.userId,
      profileId: input.profileId,
      context: prismaContext,
      status: "pending",
    },
  });

  if (!pending || pending.publicId !== input.cloudinary.publicId) {
    throw new Error("Upload not found or public ID mismatch");
  }

  const previous = await getActiveUpload(input.profileId, prismaContext);

  const active = await prisma.$transaction(async (tx) => {
    const updated = await tx.upload.update({
      where: { id: pending.id },
      data: {
        status: "active",
        url,
        secureUrl: input.cloudinary.secureUrl ?? url,
        width: input.cloudinary.width,
        height: input.cloudinary.height,
        bytes: input.cloudinary.bytes,
        format: input.cloudinary.format,
        originalFilename: input.cloudinary.originalFilename,
        mimeType: input.cloudinary.mimeType,
      },
    });

    await tx.profile.update({
      where: { id: input.profileId },
      data: { [urlField]: url },
    });

    if (previous && previous.id !== pending.id) {
      await tx.upload.update({
        where: { id: previous.id },
        data: {
          status: "replaced",
          replacedAt: new Date(),
        },
      });
    }

    return updated;
  });

  if (previous && previous.id !== pending.id) {
    try {
      await destroyImage(previous.publicId);
    } catch {
      // Already removed or Cloudinary unavailable — DB state is source of truth
    }
  }

  return { url, uploadId: active.id };
}

export async function removeActiveUpload(
  profileId: string,
  context: ProfileUploadContext,
) {
  const prismaContext = toPrismaUploadContext(context);
  const urlField = profileUrlFieldForContext(context);
  const active = await getActiveUpload(profileId, prismaContext);

  if (!active) {
    await prisma.profile.update({
      where: { id: profileId },
      data: { [urlField]: null },
    });
    return { removed: false as const };
  }

  await prisma.$transaction([
    prisma.upload.update({
      where: { id: active.id },
      data: {
        status: "deleted",
        deletedAt: new Date(),
      },
    }),
    prisma.profile.update({
      where: { id: profileId },
      data: { [urlField]: null },
    }),
  ]);

  try {
    await destroyImage(active.publicId);
  } catch {
    // ignore destroy failures
  }

  return { removed: true as const, uploadId: active.id };
}

export async function syncClearedProfileImageFields(
  profileId: string,
  previous: {
    avatarUrl?: string | null;
    ogImageUrl?: string | null;
    twitterImageUrl?: string | null;
    faviconUrl?: string | null;
  },
  next: {
    avatarUrl?: string | null;
    ogImageUrl?: string | null;
    twitterImageUrl?: string | null;
    faviconUrl?: string | null;
  },
) {
  const checks: {
    context: ProfileUploadContext;
    was: string | null | undefined;
    now: string | null | undefined;
  }[] = [
    { context: "avatar", was: previous.avatarUrl, now: next.avatarUrl },
    { context: "seo_og", was: previous.ogImageUrl, now: next.ogImageUrl },
    { context: "seo_twitter", was: previous.twitterImageUrl, now: next.twitterImageUrl },
    { context: "favicon", was: previous.faviconUrl, now: next.faviconUrl },
  ];

  for (const check of checks) {
    const cleared =
      check.now === null &&
      (check.was !== null && check.was !== undefined && check.was !== "");
    if (cleared) {
      await removeActiveUpload(profileId, check.context);
    }
  }
}
