import Link from "next/link";
import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

type SkinBrandingLinkProps = {
  hideBranding?: boolean;
  className?: string;
  style?: CSSProperties;
  accentClassName?: string;
  accentStyle?: CSSProperties;
  /** Renders "made with cladly" without accent styling on the word cladly. */
  plain?: boolean;
};

export function SkinBrandingLink({
  hideBranding = false,
  className,
  style,
  accentClassName,
  accentStyle,
  plain = false,
}: SkinBrandingLinkProps) {
  if (hideBranding) return null;

  return (
    <Link href="/" className={className} style={style}>
      {plain ? (
        "made with cladly"
      ) : (
        <>
          made with{" "}
          {accentClassName ? (
            <span className={cn(accentClassName)}>cladly</span>
          ) : (
            <span style={accentStyle}>cladly</span>
          )}
        </>
      )}
    </Link>
  );
}
