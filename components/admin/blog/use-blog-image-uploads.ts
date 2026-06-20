"use client";

import { useCallback, useRef } from "react";

import {
  collectBlogImagePublicIds,
  diffRemovedBlogImagePublicIds,
} from "@/lib/blog/cloudinary-images";
import {
  deleteUnusedBlogImages,
  type BlogImageUploadResult,
  uploadBlogImage,
} from "@/lib/api/admin-blog-upload-client";

export function useBlogImageUploads(initialContent = "", initialOgImage?: string | null) {
  const sessionUploadsRef = useRef(new Map<string, string>());
  const savedBaselineRef = useRef({
    content: initialContent,
    ogImage: initialOgImage ?? null,
  });

  const trackUpload = useCallback((result: BlogImageUploadResult) => {
    sessionUploadsRef.current.set(result.publicId, result.url);
  }, []);

  const createUploadHandler = useCallback(
    (slug?: string) => async (file: File) => {
      const result = await uploadBlogImage(file, slug);
      trackUpload(result);
      return result.url;
    },
    [trackUpload],
  );

  const syncSavedBaseline = useCallback((content: string, ogImage?: string | null) => {
    savedBaselineRef.current = {
      content,
      ogImage: ogImage ?? null,
    };
  }, []);

  const cleanupAfterSave = useCallback(
    async (content: string, ogImage?: string | null) => {
      const used = collectBlogImagePublicIds(content, ogImage);
      const removedFromBaseline = diffRemovedBlogImagePublicIds({
        previousContent: savedBaselineRef.current.content,
        nextContent: content,
        previousOgImage: savedBaselineRef.current.ogImage,
        nextOgImage: ogImage ?? null,
      });

      const unusedSessionUploads = [...sessionUploadsRef.current.keys()].filter(
        (publicId) => !used.has(publicId),
      );

      const toDelete = [...new Set([...removedFromBaseline, ...unusedSessionUploads])];
      await deleteUnusedBlogImages(toDelete);

      for (const publicId of toDelete) {
        sessionUploadsRef.current.delete(publicId);
      }

      syncSavedBaseline(content, ogImage);
    },
    [syncSavedBaseline],
  );

  const cleanupOnCancel = useCallback(async (content: string, ogImage?: string | null) => {
    const used = collectBlogImagePublicIds(content, ogImage);
    const unusedSessionUploads = [...sessionUploadsRef.current.keys()].filter(
      (publicId) => !used.has(publicId),
    );

    if (unusedSessionUploads.length === 0) return;

    await deleteUnusedBlogImages(unusedSessionUploads);
    for (const publicId of unusedSessionUploads) {
      sessionUploadsRef.current.delete(publicId);
    }
  }, []);

  return {
    createUploadHandler,
    cleanupAfterSave,
    cleanupOnCancel,
    syncSavedBaseline,
    trackUpload,
  };
}
