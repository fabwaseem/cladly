import { uploadBlockImage } from "@/lib/api/upload-client";
import type {
  GalleryBlockConfig,
  ImageBlockConfig,
  ProductBlockConfig,
} from "@/lib/blocks/types";

export type PendingImageSelection = {
  file: File;
  preview: string;
};

export type SingleImagePending = {
  selection: PendingImageSelection | null;
  removed: boolean;
};

export async function resolveImageBlockDraft(
  config: ImageBlockConfig,
  pending: SingleImagePending,
  profileId: string,
): Promise<ImageBlockConfig> {
  if (pending.removed) {
    return { ...config, url: "" };
  }

  if (pending.selection) {
    const result = await uploadBlockImage({
      profileId,
      file: pending.selection.file,
      originalFilename: pending.selection.file.name,
    });
    return { ...config, url: result.url };
  }

  return config;
}

export async function resolveProductBlockDraft(
  config: ProductBlockConfig,
  pending: SingleImagePending,
  profileId: string,
): Promise<ProductBlockConfig> {
  if (pending.removed) {
    return { ...config, imageUrl: undefined };
  }

  if (pending.selection) {
    const result = await uploadBlockImage({
      profileId,
      file: pending.selection.file,
      originalFilename: pending.selection.file.name,
    });
    return { ...config, imageUrl: result.url };
  }

  return config;
}

export async function resolveGalleryBlockDraft(
  config: GalleryBlockConfig,
  pendingByIndex: Map<number, PendingImageSelection>,
  removedIndices: Set<number>,
  profileId: string,
): Promise<GalleryBlockConfig> {
  const items = await Promise.all(
    config.items.map(async (item, index) => {
      if (removedIndices.has(index)) {
        return { ...item, imageUrl: "" };
      }

      const pending = pendingByIndex.get(index);
      if (pending) {
        const result = await uploadBlockImage({
          profileId,
          file: pending.file,
          originalFilename: pending.file.name,
        });
        return { ...item, imageUrl: result.url };
      }

      return item;
    }),
  );

  return { ...config, items };
}
