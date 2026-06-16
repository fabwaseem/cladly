"use client";

import { ImageUploader } from "@/components/uploads/image-uploader";

export type DeferredBlockImageProps = {
  pendingPreview: string | null;
  removed: boolean;
  disabled?: boolean;
  onFileSelect: (file: File) => void;
  onRemove: () => void;
};

type BlockImageFieldProps = {
  value: string;
  upload: DeferredBlockImageProps;
  label?: string;
  hint?: string;
  aspectClassName?: string;
  recommendedSize?: string;
};

export function BlockImageField({
  value,
  upload,
  label = "Image",
  hint,
  aspectClassName = "aspect-video",
  recommendedSize,
}: BlockImageFieldProps) {
  const previewValue = upload.removed ? null : value || null;

  return (
    <ImageUploader
      label={label}
      hint={hint}
      recommendedSize={recommendedSize}
      aspectClassName={aspectClassName}
      value={previewValue}
      pendingPreview={upload.pendingPreview}
      disabled={upload.disabled}
      onFileSelect={upload.onFileSelect}
      onRemove={previewValue || upload.pendingPreview ? upload.onRemove : undefined}
    />
  );
}
