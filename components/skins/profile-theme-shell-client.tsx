"use client";

import { useEffect } from "react";

import { getProfileFontMeta } from "@/lib/fonts/profile-font-meta";
import { cn } from "@/lib/utils";

type ProfileThemeShellClientProps = {
  fontId: string | null | undefined;
  children: React.ReactNode;
  className?: string;
};

/** Client-safe font wrapper for dashboard phone preview — loads one Google Font at a time. */
export function ProfileThemeShellClient({
  fontId,
  children,
  className,
}: ProfileThemeShellClientProps) {
  const font = getProfileFontMeta(fontId);

  useEffect(() => {
    const id = `cladly-preview-font-${font.id}`;
    if (document.getElementById(id)) return;

    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?family=${font.googleQuery}&display=swap`;
    document.head.appendChild(link);
  }, [font.id, font.googleQuery]);

  return (
    <div
      className={cn("profile-skin-root", className)}
      style={{ fontFamily: font.family }}
    >
      {children}
    </div>
  );
}
