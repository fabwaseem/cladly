import { validateUploadFile } from "@/lib/api/upload-client";

export type BlogImageUploadResult = {
  url: string;
  publicId: string;
  width?: number;
  height?: number;
};

export async function uploadBlogImage(
  file: File,
  slug?: string,
): Promise<BlogImageUploadResult> {
  const validationError = validateUploadFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const form = new FormData();
  form.append("file", file, file.name);
  if (slug?.trim()) {
    form.append("slug", slug.trim());
  }

  const response = await fetch("/api/admin/blog/upload-image", {
    method: "POST",
    body: form,
  });

  const data = (await response.json()) as BlogImageUploadResult & {
    error?: string;
  };

  if (!response.ok) {
    throw new Error(data.error ?? "Upload failed");
  }

  if (!data.url || !data.publicId) {
    throw new Error("Upload failed");
  }

  return {
    url: data.url,
    publicId: data.publicId,
    width: data.width,
    height: data.height,
  };
}

export async function deleteBlogImage(publicId: string) {
  const response = await fetch("/api/admin/blog/upload-image", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ publicId }),
  });

  const data = (await response.json()) as { error?: string };

  if (!response.ok) {
    throw new Error(data.error ?? "Could not delete image");
  }
}

export async function deleteUnusedBlogImages(publicIds: string[]) {
  await Promise.allSettled(publicIds.map((publicId) => deleteBlogImage(publicId)));
}
