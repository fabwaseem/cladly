import type { CSSProperties, ReactNode } from "react";

import { layoutDataAttributes } from "@/lib/skins/layout-config";
import { resolveBaseSkinId } from "@/lib/skins/custom-skin-id";
import { getSkinTokens } from "@/lib/skins/definitions";
import {
  resolveTokens,
  skinShellBackgroundStyle,
  tokensToCssVars,
} from "@/lib/skins/resolve-tokens";
import type { BioProfile } from "@/lib/skins/types";
import { cn } from "@/lib/utils";

export type SkinTokenShellProps = {
  skinId: string;
  profile: BioProfile;
  className?: string;
  children: ReactNode;
  /** Decorative layers rendered inside the shell (scanlines, vignettes, etc.). */
  decor?: ReactNode;
  style?: CSSProperties;
};

export function SkinTokenShell({
  skinId,
  profile,
  className,
  children,
  decor,
  style,
}: SkinTokenShellProps) {
  const baseSkinId = resolveBaseSkinId(skinId, profile.skinCustomization);
  const tokens = resolveTokens(
    getSkinTokens(baseSkinId),
    profile.skinCustomization ?? undefined,
  );
  const cssVars = tokensToCssVars(tokens);
  const background = skinShellBackgroundStyle(tokens);
  const layoutAttrs = layoutDataAttributes(tokens.layout);

  return (
    <div
      data-skin-shell
      data-skin-id={skinId}
      {...layoutAttrs}
      className={cn("relative min-h-dvh", className)}
      style={{
        ...cssVars,
        ...background,
        color: tokens.colors.ink,
        ...style,
      }}
    >
      {decor}
      {children}
    </div>
  );
}
