"use client";

import { Camera, CircleNotch, Trash } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";

import { ImageCropModal } from "@/components/uploads/image-crop-modal";
import { getInitials } from "@/components/ui/avatar";
import { replaceProfileImage, removeUpload, validateUploadFile } from "@/lib/api/upload-client";
import type { ProfileDto } from "@/lib/api/types";
import { useUpdateProfile } from "@/lib/hooks/use-profile";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

type ProfileAvatarUploadProps = {
  profile: ProfileDto;
  className?: string;
};

export function ProfileAvatarUpload({ profile, className }: ProfileAvatarUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const updateProfile = useUpdateProfile();
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [cropOpen, setCropOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    return () => {
      if (cropSrc?.startsWith("blob:")) {
        URL.revokeObjectURL(cropSrc);
      }
    };
  }, [cropSrc]);

  function openFilePicker() {
    inputRef.current?.click();
  }

  function handleFileSelected(file: File) {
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

  async function handleCropConfirm(blob: Blob) {
    setUploading(true);
    try {
      const result = await replaceProfileImage({
        profileId: profile.id,
        context: "avatar",
        file: blob,
        originalFilename: blob.type === "image/png" ? "avatar.png" : "avatar.jpg",
      });
      await updateProfile.mutateAsync({ avatarUrl: result.url });
      toast.success("Profile photo updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not upload photo");
    } finally {
      setUploading(false);
    }
  }

  async function handleRemove() {
    setUploading(true);
    try {
      await removeUpload(profile.id, "avatar");
      await updateProfile.mutateAsync({ avatarUrl: null });
      toast.success("Profile photo removed");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not remove photo");
    } finally {
      setUploading(false);
    }
  }

  const displayName = profile.displayName ?? profile.username;

  return (
    <>
      <div
        className={cn(
          "group relative h-16 w-16 shrink-0 overflow-visible sm:h-[72px] sm:w-[72px]",
          className,
        )}
      >
        <div className="relative h-full w-full overflow-hidden rounded-full border-2 border-clad-border bg-clad-accent-subtle shadow-[0_6px_24px_var(--clad-shadow-layer)]">
          {profile.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.avatarUrl}
              alt={displayName}
              className="h-full w-full object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center font-display text-xl font-bold text-clad-accent">
              {getInitials(displayName)}
            </span>
          )}

          <button
            type="button"
            onClick={openFilePicker}
            disabled={uploading}
            aria-label={profile.avatarUrl ? "Change profile photo" : "Add profile photo"}
            className="absolute inset-0 flex items-center justify-center bg-clad-ink/0 text-white opacity-0 transition-opacity group-hover:bg-clad-ink/45 group-hover:opacity-100 focus-visible:bg-clad-ink/45 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-clad-accent/25"
          >
            {uploading ? (
              <CircleNotch className="h-6 w-6 animate-spin" weight="bold" />
            ) : (
              <Camera className="h-6 w-6" weight="duotone" />
            )}
          </button>
        </div>

        {profile.avatarUrl ? (
          <button
            type="button"
            className="absolute bottom-2 right-2 z-10 flex h-7 w-7 translate-x-1/2 translate-y-1/2 items-center justify-center rounded-full border border-clad-border bg-clad-surface text-clad-error opacity-0 shadow-sm transition-opacity hover:bg-clad-error/10 group-hover:opacity-100 focus-visible:opacity-100 disabled:pointer-events-none disabled:opacity-0"
            disabled={uploading}
            aria-label="Remove profile photo"
            onClick={(event) => {
              event.stopPropagation();
              void handleRemove();
            }}
          >
            <Trash className="h-3.5 w-3.5" weight="duotone" />
          </button>
        ) : null}

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) handleFileSelected(file);
            event.target.value = "";
          }}
        />
      </div>

      <ImageCropModal
        open={cropOpen}
        imageSrc={cropSrc}
        aspect={1}
        title="Crop profile photo"
        onOpenChange={setCropOpen}
        onConfirm={handleCropConfirm}
      />
    </>
  );
}
