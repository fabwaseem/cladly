"use client";

import { Plus } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";

import { ImageCropModal } from "@/components/uploads/image-crop-modal";
import { getInitials } from "@/components/ui/avatar";
import { validateUploadFile } from "@/lib/api/upload-client";
import { toast } from "@/lib/toast";

type OnboardingAvatarPickerProps = {
  displayName: string;
  previewUrl: string | null;
  onPreviewChange: (url: string | null) => void;
  onBlobChange: (blob: Blob | null) => void;
};

export function OnboardingAvatarPicker({
  displayName,
  previewUrl,
  onPreviewChange,
  onBlobChange,
}: OnboardingAvatarPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [cropOpen, setCropOpen] = useState(false);

  useEffect(() => {
    return () => {
      if (cropSrc?.startsWith("blob:")) {
        URL.revokeObjectURL(cropSrc);
      }
    };
  }, [cropSrc]);

  function openPicker() {
    inputRef.current?.click();
  }

  function handleFile(file: File) {
    const validationError = validateUploadFile(file);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    if (cropSrc?.startsWith("blob:")) {
      URL.revokeObjectURL(cropSrc);
    }

    setCropSrc(URL.createObjectURL(file));
    setCropOpen(true);
  }

  function handleCropConfirm(blob: Blob) {
    if (previewUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }

    const nextUrl = URL.createObjectURL(blob);
    onPreviewChange(nextUrl);
    onBlobChange(blob);
  }

  return (
    <>
      <div className="onboarding-profile__avatar-wrap">
        <button
          type="button"
          className="onboarding-profile__avatar-btn"
          onClick={openPicker}
          aria-label="Add profile photo"
        >
          <div className="onboarding-profile__avatar">
            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previewUrl} alt="" />
            ) : (
              getInitials(displayName || "You")
            )}
          </div>
          <span className="onboarding-profile__avatar-add">
            <Plus className="size-4" weight="bold" />
          </span>
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) handleFile(file);
        }}
      />

      <ImageCropModal
        open={cropOpen}
        imageSrc={cropSrc}
        aspect={1}
        title="Crop profile photo"
        tone="light"
        onOpenChange={setCropOpen}
        onConfirm={handleCropConfirm}
      />
    </>
  );
}
