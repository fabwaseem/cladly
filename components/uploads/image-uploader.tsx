"use client";

import { Image as ImageIcon, Trash, UploadSimple } from "@phosphor-icons/react";
import { useRef, useState } from "react";

import { validateUploadFile } from "@/lib/api/upload-client";
import { cn } from "@/lib/utils";

type ImageUploaderProps = {
  value?: string | null;
  pendingPreview?: string | null;
  label: string;
  hint?: string;
  aspectClassName?: string;
  recommendedSize?: string;
  disabled?: boolean;
  onFileSelect: (file: File) => void;
  onRemove?: () => void;
};

export function ImageUploader({
  value,
  pendingPreview,
  label,
  hint,
  aspectClassName = "aspect-[1200/630]",
  recommendedSize,
  disabled = false,
  onFileSelect,
  onRemove,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const preview = pendingPreview || value || null;

  function handleFile(file: File) {
    const validationError = validateUploadFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    onFileSelect(file);
  }

  return (
    <div className="space-y-2">
      <div>
        <p className="text-sm font-medium text-clad-ink">{label}</p>
        {hint ? <p className="mt-0.5 text-xs text-clad-ink-muted">{hint}</p> : null}
        {recommendedSize ? (
          <p className="mt-0.5 text-xs text-clad-ink-muted">{recommendedSize}</p>
        ) : null}
      </div>

      <div
        className={cn(
          "group relative overflow-hidden rounded-clad-lg border border-dashed transition-colors",
          aspectClassName,
          dragOver ? "border-clad-accent bg-clad-accent-subtle/40" : "border-clad-border bg-clad-surface-2/50",
          disabled ? "pointer-events-none opacity-60" : "cursor-pointer hover:border-clad-accent/50",
        )}
        onDragOver={(event) => {
          event.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragOver(false);
          const file = event.dataTransfer.files?.[0];
          if (file) handleFile(file);
        }}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        role="button"
        tabIndex={disabled ? -1 : 0}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          disabled={disabled}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) handleFile(file);
            event.target.value = "";
          }}
        />

        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 px-4 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-clad-accent-subtle text-clad-accent">
              <ImageIcon className="h-6 w-6" weight="duotone" />
            </span>
            <p className="text-sm font-medium text-clad-ink">Drop an image or click to browse</p>
            <p className="text-xs text-clad-ink-muted">JPEG, PNG, WebP, GIF up to 5 MB</p>
          </div>
        )}

        {preview ? (
          <>
            {onRemove ? (
              <button
                type="button"
                aria-label="Remove image"
                disabled={disabled}
                className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-clad-border bg-clad-surface text-clad-error shadow-sm transition-colors hover:bg-clad-error/10"
                onClick={(event) => {
                  event.stopPropagation();
                  onRemove();
                }}
              >
                <Trash className="h-4 w-4" weight="duotone" />
              </button>
            ) : null}

            <div className="absolute inset-0 flex items-center justify-center gap-2 bg-clad-ink/0 opacity-0 transition-opacity group-hover:bg-clad-ink/40 group-hover:opacity-100">
              <span className="inline-flex items-center gap-2 rounded-full bg-clad-surface px-4 py-2 text-sm font-medium text-clad-ink shadow-lg">
                <UploadSimple className="h-4 w-4" weight="duotone" />
                Change image
              </span>
              {onRemove ? (
                <button
                  type="button"
                  aria-label="Remove image"
                  disabled={disabled}
                  className="inline-flex items-center gap-2 rounded-full bg-clad-surface px-4 py-2 text-sm font-medium text-clad-error shadow-lg transition-colors hover:bg-clad-error/10"
                  onClick={(event) => {
                    event.stopPropagation();
                    onRemove();
                  }}
                >
                  <Trash className="h-4 w-4" weight="duotone" />
                  Remove
                </button>
              ) : null}
            </div>
          </>
        ) : null}
      </div>

      {error ? <p className="text-sm text-clad-error">{error}</p> : null}
    </div>
  );
}
