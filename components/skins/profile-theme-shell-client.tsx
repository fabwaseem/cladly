"use client";

import { useEffect } from "react";

import { extractFontFamilyName, loadGoogleFont } from "@/lib/skins/font-loader";
import { cn } from "@/lib/utils";

type ProfileThemeShellClientProps = {
  fontDisplay?: string;
  fontBody?: string;
  children: React.ReactNode;
  className?: string;
};

/** Client-safe font wrapper for dashboard phone preview. */
export function ProfileThemeShellClient({
  fontDisplay,
  fontBody,
  children,
  className,
}: ProfileThemeShellClientProps) {
  useEffect(() => {
    if (fontDisplay) loadGoogleFont(fontDisplay);
    if (fontBody) loadGoogleFont(fontBody);
  }, [fontDisplay, fontBody]);

  const bodyFamily = fontBody ?? fontDisplay;

  return (
    <div
      className={cn("profile-skin-root", className)}
      style={bodyFamily ? { fontFamily: bodyFamily } : undefined}
    >
      {children}
    </div>
  );
}

export function fontsFromTypography(
  typography?: { fontDisplay?: string; fontBody?: string } | null,
) {
  return {
    fontDisplay: typography?.fontDisplay,
    fontBody: typography?.fontBody ?? typography?.fontDisplay,
  };
}

export function displayFontLabel(fontDisplay?: string) {
  return extractFontFamilyName(fontDisplay ?? "") ?? undefined;
}
