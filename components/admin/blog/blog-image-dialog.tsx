"use client";

import { ImageSquare, UploadSimple } from "@phosphor-icons/react";
import {
  allowSetImageDimensions$,
  closeImageDialog$,
  imageDialogState$,
  imageUploadHandler$,
  saveImage$,
} from "@mdxeditor/editor";
import { useCellValues, usePublisher } from "@mdxeditor/gurx";
import { useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal";
import { cn } from "@/lib/utils";

export function BlogImageDialog() {
  const [state, imageUploadHandler, allowSetImageDimensions] = useCellValues(
    imageDialogState$,
    imageUploadHandler$,
    allowSetImageDimensions$,
  );
  const saveImage = usePublisher(saveImage$);
  const closeImageDialog = usePublisher(closeImageDialog$);

  const [src, setSrc] = useState("");
  const [altText, setAltText] = useState("");
  const [title, setTitle] = useState("");
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);

  const isOpen = state.type !== "inactive";
  const isEditing = state.type === "editing";

  useEffect(() => {
    if (!isOpen) {
      setSrc("");
      setAltText("");
      setTitle("");
      setWidth("");
      setHeight("");
      setSelectedFile(null);
      setError(null);
      setIsSaving(false);
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
      return;
    }

    if (state.type === "editing") {
      setSrc(state.initialValues.src ?? "");
      setAltText(state.initialValues.altText ?? "");
      setTitle(state.initialValues.title ?? "");
      setWidth(
        typeof state.initialValues.width === "number"
          ? String(state.initialValues.width)
          : "",
      );
      setHeight(
        typeof state.initialValues.height === "number"
          ? String(state.initialValues.height)
          : "",
      );
    }
  }, [isOpen, state]);

  const previewUrl = useMemo(() => {
    if (selectedFile) {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
      objectUrlRef.current = URL.createObjectURL(selectedFile);
      return objectUrlRef.current;
    }

    if (src.trim()) {
      return src.trim();
    }

    return null;
  }, [selectedFile, src]);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  function handleClose() {
    closeImageDialog();
  }

  function handleFileChange(file: File | null) {
    setSelectedFile(file);
    setError(null);
    if (file) {
      setSrc("");
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (!selectedFile && !src.trim()) {
      setError("Choose an image file or paste an image URL.");
      return;
    }

    setIsSaving(true);

    try {
      let resolvedSrc = src.trim();

      if (selectedFile) {
        if (!imageUploadHandler) {
          throw new Error("Image uploads are not configured.");
        }
        resolvedSrc = await imageUploadHandler(selectedFile);
      }

      saveImage({
        src: resolvedSrc,
        altText: altText.trim(),
        title: title.trim(),
        width: width ? Number(width) : undefined,
        height: height ? Number(height) : undefined,
      });
      handleClose();
    } catch (uploadError) {
      setError(
        uploadError instanceof Error ? uploadError.message : "Upload failed.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Modal
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
    >
      <ModalContent className="max-w-xl">
        <ModalHeader>
          <ModalTitle>{isEditing ? "Edit image" : "Insert image"}</ModalTitle>
          <ModalDescription>
            Upload from your device or paste a Cloudinary URL. Alt text helps
            accessibility and SEO.
          </ModalDescription>
        </ModalHeader>

        <form onSubmit={(event) => void handleSubmit(event)} className="space-y-5">
          <div
            className={cn(
              "overflow-hidden rounded-clad-md border border-clad-border bg-clad-surface-2",
              previewUrl ? "border-solid" : "border-dashed",
            )}
          >
            {previewUrl ? (
              <div className="relative aspect-video w-full bg-clad-canvas">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt={altText || "Selected image preview"}
                  className="h-full w-full object-contain"
                />
              </div>
            ) : (
              <div className="flex aspect-video flex-col items-center justify-center gap-3 px-6 text-center">
                <div className="flex size-12 items-center justify-center rounded-full bg-clad-accent-subtle text-clad-accent">
                  <ImageSquare className="size-6" weight="duotone" />
                </div>
                <p className="text-sm text-clad-ink-muted">
                  Image preview will appear here
                </p>
              </div>
            )}
          </div>

          {imageUploadHandler ? (
            <div className="space-y-2">
              <label className="text-sm font-medium text-clad-ink">
                Upload from device
              </label>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full items-center justify-center gap-2 rounded-clad-md border border-dashed border-clad-border-strong bg-clad-surface px-4 py-5 text-sm text-clad-ink-muted transition-colors hover:border-clad-accent hover:bg-clad-accent-subtle hover:text-clad-ink"
              >
                <UploadSimple className="size-4" weight="bold" />
                {selectedFile ? selectedFile.name : "Choose image file"}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={(event) =>
                  handleFileChange(event.target.files?.[0] ?? null)
                }
              />
              <p className="text-xs text-clad-ink-muted">
                JPEG, PNG, WebP, or GIF up to 5 MB
              </p>
            </div>
          ) : null}

          {imageUploadHandler ? (
            <div className="relative">
              <div className="absolute inset-x-0 top-1/2 h-px bg-clad-border" />
              <p className="relative mx-auto w-fit bg-clad-surface px-3 text-xs uppercase tracking-wide text-clad-ink-muted">
                or use URL
              </p>
            </div>
          ) : null}

          <div className="space-y-2">
            <label className="text-sm font-medium text-clad-ink" htmlFor="blog-image-src">
              Image URL
            </label>
            <Input
              id="blog-image-src"
              value={src}
              onChange={(event) => {
                setSrc(event.target.value);
                if (event.target.value.trim()) {
                  setSelectedFile(null);
                }
              }}
              placeholder="https://res.cloudinary.com/..."
              disabled={Boolean(selectedFile)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium text-clad-ink" htmlFor="blog-image-alt">
                Alt text
              </label>
              <Input
                id="blog-image-alt"
                value={altText}
                onChange={(event) => setAltText(event.target.value)}
                placeholder="Describe the image"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-clad-ink" htmlFor="blog-image-title">
                Title
              </label>
              <Input
                id="blog-image-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Optional caption"
              />
            </div>
          </div>

          {allowSetImageDimensions ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-clad-ink" htmlFor="blog-image-width">
                  Width
                </label>
                <Input
                  id="blog-image-width"
                  type="number"
                  min={0}
                  value={width}
                  onChange={(event) => setWidth(event.target.value)}
                  placeholder="Auto"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-clad-ink" htmlFor="blog-image-height">
                  Height
                </label>
                <Input
                  id="blog-image-height"
                  type="number"
                  min={0}
                  value={height}
                  onChange={(event) => setHeight(event.target.value)}
                  placeholder="Auto"
                />
              </div>
            </div>
          ) : null}

          {error ? (
            <p className="rounded-clad-md border border-clad-error/20 bg-clad-error/10 px-3 py-2 text-sm text-clad-error">
              {error}
            </p>
          ) : null}

          <ModalFooter>
            <Button type="button" variant="secondary" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Uploading…" : isEditing ? "Update image" : "Insert image"}
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
}
