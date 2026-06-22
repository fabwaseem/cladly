"use client";

import type { ComponentPropsWithoutRef, ReactNode } from "react";

import { usePreviewMode } from "@/components/bio/blocks/preview-block-context";
import { cn } from "@/lib/utils";

type PreviewSafeLinkProps = Omit<ComponentPropsWithoutRef<"a">, "href"> & {
  href: string;
  preview?: boolean;
  children: ReactNode;
};

/** Renders a span in phone-preview mode to avoid nested interactive elements. */
export function PreviewSafeLink({
  preview,
  href,
  className,
  children,
  target,
  rel,
  download,
  ...rest
}: PreviewSafeLinkProps) {
  const inPreview = preview ?? usePreviewMode();

  if (inPreview) {
    return (
      <span className={cn(className)} {...rest}>
        {children}
      </span>
    );
  }

  return (
    <a
      href={href}
      className={className}
      target={target}
      rel={rel}
      download={download}
      {...rest}
    >
      {children}
    </a>
  );
}
