import "server-only";

import {
  collectBlogImagePublicIds,
  diffRemovedBlogImagePublicIds,
} from "@/lib/blog/cloudinary-images";
import { destroyImage } from "@/lib/cloudinary/server";

function isManagedBlogPublicId(publicId: string) {
  return publicId.startsWith("cladly/blog/");
}

export async function deleteBlogImages(publicIds: string[]) {
  const unique = [...new Set(publicIds)].filter(isManagedBlogPublicId);
  if (unique.length === 0) return;

  await Promise.allSettled(unique.map((publicId) => destroyImage(publicId)));
}

export async function deleteBlogImagesFromContent(
  content: string,
  ogImage?: string | null,
) {
  await deleteBlogImages([...collectBlogImagePublicIds(content, ogImage)]);
}

export async function cleanupRemovedBlogImages(input: {
  previousContent: string;
  nextContent: string;
  previousOgImage?: string | null;
  nextOgImage?: string | null;
}) {
  const removed = diffRemovedBlogImagePublicIds(input);
  await deleteBlogImages(removed);
}
