import {
  resolveProfileFontStack,
  uniqueResolvedProfileFonts,
  type ResolvedProfileFont,
} from "@/lib/skins/resolve-profile-fonts";
import { cn } from "@/lib/utils";

type ProfileThemeShellProps = {
  fontDisplay?: string;
  fontBody?: string;
  children: React.ReactNode;
  className?: string;
};

/** Applies resolved skin typography fonts to a public profile skin tree. */
export function ProfileThemeShell({
  fontDisplay,
  fontBody,
  children,
  className,
}: ProfileThemeShellProps) {
  const fonts: ResolvedProfileFont[] = uniqueResolvedProfileFonts([
    fontDisplay,
    fontBody,
  ]);
  const bodyFont =
    resolveProfileFontStack(fontBody) ??
    resolveProfileFontStack(fontDisplay);

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="preconnect" href="https://images.unsplash.com" />
      <link rel="preconnect" href="https://res.cloudinary.com" />
      {fonts.map((font) =>
        font.googleStylesheetHref ? (
          <link
            key={font.googleStylesheetHref}
            rel="stylesheet"
            href={font.googleStylesheetHref}
          />
        ) : null,
      )}
      <div
        className={cn("profile-skin-root", className)}
        style={bodyFont ? { fontFamily: bodyFont.cssStack } : undefined}
      >
        {children}
      </div>
    </>
  );
}
