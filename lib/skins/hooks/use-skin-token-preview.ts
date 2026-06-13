"use client";

import { useEffect } from "react";

import { layoutDataAttributes } from "@/lib/skins/layout-config";
import { blockSpacingToGap } from "@/lib/skins/resolve-tokens";
import type { SkinLayoutTokens } from "@/lib/skins/tokens";
import type { SkinShellBackgroundStyle } from "@/lib/skins/resolve-tokens";

export type SkinTokenPreviewMessage = {
  type: "SKIN_TOKEN_UPDATE";
  cssVars: Record<string, string>;
  layout?: SkinLayoutTokens;
  shellBackground?: SkinShellBackgroundStyle;
};

export function postSkinTokenPreview(
  target: Window | null | undefined,
  cssVars: Record<string, string>,
  layout?: SkinLayoutTokens,
  shellBackground?: SkinShellBackgroundStyle,
) {
  target?.postMessage(
    {
      type: "SKIN_TOKEN_UPDATE",
      cssVars,
      layout,
      shellBackground,
    } satisfies SkinTokenPreviewMessage,
    "*",
  );
}

function applyLayoutAttributes(
  shell: HTMLElement,
  layout: SkinLayoutTokens,
) {
  const attrs = layoutDataAttributes(layout);
  for (const [key, value] of Object.entries(attrs)) {
    shell.setAttribute(key, value);
  }
}

function applyCssVars(target: HTMLElement, cssVars: Record<string, string>) {
  for (const [key, value] of Object.entries(cssVars)) {
    target.style.setProperty(key, value);
  }
}

const SHELL_BACKGROUND_KEYS = [
  "backgroundColor",
  "backgroundImage",
  "backgroundSize",
  "backgroundRepeat",
  "backgroundPosition",
] as const;

function applyShellBackground(
  shell: HTMLElement,
  shellBackground: SkinShellBackgroundStyle,
) {
  for (const key of SHELL_BACKGROUND_KEYS) {
    const value = shellBackground[key];
    shell.style[key] = value != null ? String(value) : "";
  }
}

export function useSkinTokenPreview(enabled = true) {
  useEffect(() => {
    if (!enabled) return;

    const handler = (event: MessageEvent<SkinTokenPreviewMessage>) => {
      if (event.data?.type !== "SKIN_TOKEN_UPDATE") return;
      const shell = document.querySelector<HTMLElement>("[data-skin-shell]");
      if (!shell) return;

      applyCssVars(shell, event.data.cssVars);

      const blocksRoot = shell.querySelector<HTMLElement>(".skin-blocks-root");
      if (blocksRoot) {
        applyCssVars(blocksRoot, event.data.cssVars);
      }

      if (event.data.layout) {
        applyLayoutAttributes(shell, event.data.layout);
        const gap = blockSpacingToGap(event.data.layout.blockSpacing);
        shell.querySelectorAll<HTMLElement>(".skin-blocks-grid").forEach((grid) => {
          grid.style.gap = gap;
        });
        shell
          .querySelectorAll<HTMLElement>(".skin-blocks-grid--masonry .skin-block-cell")
          .forEach((cell) => {
            cell.style.marginBottom = gap;
          });
        shell.querySelectorAll<HTMLElement>(".skin-blocks-grid--masonry").forEach((grid) => {
          grid.style.columnGap = gap;
        });
      }

      if (event.data.shellBackground) {
        applyShellBackground(shell, event.data.shellBackground);
      }
    };

    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [enabled]);
}
