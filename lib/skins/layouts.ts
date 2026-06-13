import { DEFAULT_SKIN_ID } from "@/lib/skins/registry";

export const SKIN_BLOCKS_GRID_CLASS = "skin-blocks-grid skin-blocks-grid--stack";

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

export function getSkinAccentVar(skinId: string): string {
  return SKIN_ACCENT_VAR[skinId] ?? "--clad-accent";
}
