"use client";

import { CircleNotch, X } from "@phosphor-icons/react";
import { useCallback, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";

import { Button } from "@/components/ui/button";
import {
  Modal,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal";
import { getCroppedImageBlob } from "@/lib/uploads/crop-image";
import { cn } from "@/lib/utils";

import "@/app/styles/image-crop-modal.css";

type ImageCropModalProps = {
  open: boolean;
  imageSrc: string | null;
  aspect?: number;
  title?: string;
  tone?: "default" | "light";
  onOpenChange: (open: boolean) => void;
  onConfirm: (file: Blob) => Promise<void> | void;
};

export function ImageCropModal({
  open,
  imageSrc,
  aspect = 1,
  title = "Crop image",
  tone = "default",
  onOpenChange,
  onConfirm,
}: ImageCropModalProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedArea, setCroppedArea] = useState<Area | null>(null);
  const [saving, setSaving] = useState(false);
  const isLight = tone === "light";

  const onCropComplete = useCallback((_: Area, area: Area) => {
    setCroppedArea(area);
  }, []);

  async function handleSave() {
    if (!imageSrc || !croppedArea) return;
    setSaving(true);
    try {
      const blob = await getCroppedImageBlob(imageSrc, croppedArea);
      await onConfirm(blob);
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent
        showClose={!isLight}
        className={cn("max-w-lg", isLight && "image-crop-modal--light")}
      >
        {isLight ? (
          <>
            <div className="image-crop-modal__header">
              <h2 className="image-crop-modal__title">{title}</h2>
            </div>
            <button
              type="button"
              className="image-crop-modal__close"
              aria-label="Close"
              onClick={() => onOpenChange(false)}
            >
              <X className="size-4" weight="bold" />
            </button>
          </>
        ) : (
          <ModalHeader>
            <ModalTitle>{title}</ModalTitle>
          </ModalHeader>
        )}

        <div
          className={cn(
            isLight
              ? "image-crop-modal__stage"
              : "relative h-72 overflow-hidden rounded-clad-lg bg-[repeating-conic-gradient(var(--clad-border)_0%_25%,var(--clad-surface)_0%_50%)] bg-[length:16px_16px]",
          )}
        >
          {imageSrc ? (
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              aspect={aspect}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
            />
          ) : null}
        </div>

        <div className={isLight ? "image-crop-modal__zoom" : "mt-4 space-y-2"}>
          <label
            className={
              isLight
                ? "image-crop-modal__zoom-label"
                : "text-xs font-medium text-clad-ink-muted"
            }
          >
            Zoom
          </label>
          <input
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(event) => setZoom(Number(event.target.value))}
            className={
              isLight
                ? "image-crop-modal__zoom-input"
                : "w-full accent-clad-accent"
            }
          />
        </div>

        {isLight ? (
          <div className="image-crop-modal__footer">
            <button
              type="button"
              className="image-crop-modal__cancel"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="image-crop-modal__save"
              onClick={handleSave}
              disabled={saving || !imageSrc}
            >
              {saving ? <CircleNotch className="h-4 w-4 animate-spin" /> : "Save"}
            </button>
          </div>
        ) : (
          <ModalFooter>
            <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleSave} disabled={saving || !imageSrc}>
              {saving ? <CircleNotch className="h-4 w-4 animate-spin" /> : "Save"}
            </Button>
          </ModalFooter>
        )}
      </ModalContent>
    </Modal>
  );
}
