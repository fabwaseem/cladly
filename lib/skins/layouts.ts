import { DEFAULT_SKIN_ID } from "@/lib/skins/registry";

/** How blocks are arranged on the page (desktop; mobile always stacks). */
export type SkinLayoutMode =
  | "stack"
  | "grid-2"
  | "grid-3"
  | "bento"
  | "bento-wide"
  | "featured"
  | "masonry"
  | "split"
  | "ledger-rows";

export type SkinLayoutConfig = {
  mode: SkinLayoutMode;
  gap: "sm" | "md" | "lg";
};

/** Per-skin desktop layout — one editor block per cell; cells may span columns. */
export const SKIN_LAYOUTS: Record<string, SkinLayoutConfig> = {
  [DEFAULT_SKIN_ID]: { mode: "bento", gap: "md" },
  "skin.terminal": { mode: "stack", gap: "sm" },
  "skin.atelier": { mode: "stack", gap: "lg" },
  "skin.encore": { mode: "bento", gap: "md" },
  "skin.rounds": { mode: "stack", gap: "md" },
  "skin.lens": { mode: "stack", gap: "md" },
  "skin.plate": { mode: "stack", gap: "md" },
  "skin.brief": { mode: "stack", gap: "md" },
  "skin.form": { mode: "grid-2", gap: "sm" },
  "skin.chalk": { mode: "stack", gap: "md" },
  "skin.stage": { mode: "stack", gap: "md" },
  "skin.ledger": { mode: "stack", gap: "sm" },
  "skin.blueprint": { mode: "stack", gap: "md" },
  "skin.verse": { mode: "split", gap: "md" },
};

/** Maps each skin's accent custom property to block `--clad-accent` tokens. */
export const SKIN_ACCENT_VAR: Record<string, string> = {
  [DEFAULT_SKIN_ID]: "--clad-accent",
  "skin.terminal": "--tsk-accent",
  "skin.atelier": "--ask-accent",
  "skin.encore": "--esk-accent",
  "skin.rounds": "--rsk-accent",
  "skin.lens": "--lsk-accent",
  "skin.plate": "--psk-accent",
  "skin.brief": "--bsk-accent",
  "skin.form": "--fsk-accent",
  "skin.chalk": "--csk-accent",
  "skin.stage": "--ssk-accent",
  "skin.ledger": "--gsk-accent",
  "skin.blueprint": "--bpk-accent",
  "skin.verse": "--vsk-accent",
};

export function getSkinLayout(skinId: string): SkinLayoutConfig {
  return SKIN_LAYOUTS[skinId] ?? SKIN_LAYOUTS[DEFAULT_SKIN_ID];
}

export function getSkinAccentVar(skinId: string): string {
  return SKIN_ACCENT_VAR[skinId] ?? "--clad-accent";
}

export function layoutGridClass(mode: SkinLayoutMode): string {
  switch (mode) {
    case "stack":
    case "featured":
    case "ledger-rows":
      return "skin-blocks-grid skin-blocks-grid--stack";
    case "grid-2":
    case "split":
      return "skin-blocks-grid skin-blocks-grid--2";
    case "grid-3":
      return "skin-blocks-grid skin-blocks-grid--3";
    case "bento":
      return "skin-blocks-grid skin-blocks-grid--bento";
    case "bento-wide":
      return "skin-blocks-grid skin-blocks-grid--bento-wide";
    case "masonry":
      return "skin-blocks-grid skin-blocks-grid--masonry";
    default:
      return "skin-blocks-grid skin-blocks-grid--stack";
  }
}

export function layoutGapClass(gap: SkinLayoutConfig["gap"]): string {
  switch (gap) {
    case "sm":
      return "gap-2";
    case "lg":
      return "gap-4";
    default:
      return "gap-2.5 sm:gap-3";
  }
}
