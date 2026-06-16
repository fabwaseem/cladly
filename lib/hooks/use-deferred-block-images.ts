"use client";

import { useCallback, useEffect, useState } from "react";

import type { PendingImageSelection } from "@/lib/uploads/resolve-block-images";

function revokePreview(preview: string | null) {
  if (preview?.startsWith("blob:")) {
    URL.revokeObjectURL(preview);
  }
}

export function useDeferredBlockImages() {
  const [imagePending, setImagePending] = useState<PendingImageSelection | null>(null);
  const [removeImage, setRemoveImage] = useState(false);

  const [productPending, setProductPending] = useState<PendingImageSelection | null>(null);
  const [removeProductImage, setRemoveProductImage] = useState(false);

  const [galleryPending, setGalleryPending] = useState<Map<number, PendingImageSelection>>(
    () => new Map(),
  );
  const [galleryRemoved, setGalleryRemoved] = useState<Set<number>>(() => new Set());

  const reset = useCallback(() => {
    setImagePending((current) => {
      revokePreview(current?.preview ?? null);
      return null;
    });
    setRemoveImage(false);

    setProductPending((current) => {
      revokePreview(current?.preview ?? null);
      return null;
    });
    setRemoveProductImage(false);

    setGalleryPending((current) => {
      for (const entry of current.values()) {
        revokePreview(entry.preview);
      }
      return new Map();
    });
    setGalleryRemoved(new Set());
  }, []);

  useEffect(() => {
    return () => {
      reset();
    };
  }, [reset]);

  function selectImage(file: File) {
    setImagePending((current) => {
      revokePreview(current?.preview ?? null);
      return { file, preview: URL.createObjectURL(file) };
    });
    setRemoveImage(false);
  }

  function clearImage() {
    setImagePending((current) => {
      revokePreview(current?.preview ?? null);
      return null;
    });
    setRemoveImage(true);
  }

  function selectProductImage(file: File) {
    setProductPending((current) => {
      revokePreview(current?.preview ?? null);
      return { file, preview: URL.createObjectURL(file) };
    });
    setRemoveProductImage(false);
  }

  function clearProductImage() {
    setProductPending((current) => {
      revokePreview(current?.preview ?? null);
      return null;
    });
    setRemoveProductImage(true);
  }

  function selectGalleryImage(index: number, file: File) {
    setGalleryPending((current) => {
      const next = new Map(current);
      revokePreview(next.get(index)?.preview ?? null);
      next.set(index, { file, preview: URL.createObjectURL(file) });
      return next;
    });
    setGalleryRemoved((current) => {
      if (!current.has(index)) return current;
      const next = new Set(current);
      next.delete(index);
      return next;
    });
  }

  function clearGalleryImage(index: number) {
    setGalleryPending((current) => {
      const next = new Map(current);
      revokePreview(next.get(index)?.preview ?? null);
      next.delete(index);
      return next;
    });
    setGalleryRemoved((current) => {
      const next = new Set(current);
      next.add(index);
      return next;
    });
  }

  function clearGalleryPending() {
    setGalleryPending((current) => {
      for (const entry of current.values()) {
        revokePreview(entry.preview);
      }
      return new Map();
    });
    setGalleryRemoved(new Set());
  }

  return {
    image: {
      pendingPreview: imagePending?.preview ?? null,
      removed: removeImage,
      selection: imagePending,
      onFileSelect: selectImage,
      onRemove: clearImage,
    },
    product: {
      pendingPreview: productPending?.preview ?? null,
      removed: removeProductImage,
      selection: productPending,
      onFileSelect: selectProductImage,
      onRemove: clearProductImage,
    },
    gallery: {
      pendingByIndex: galleryPending,
      removedIndices: galleryRemoved,
      getUploadProps: (index: number) => ({
        pendingPreview: galleryPending.get(index)?.preview ?? null,
        removed: galleryRemoved.has(index),
        onFileSelect: (file: File) => selectGalleryImage(index, file),
        onRemove: () => clearGalleryImage(index),
      }),
      clearPending: clearGalleryPending,
    },
    reset,
  };
}
