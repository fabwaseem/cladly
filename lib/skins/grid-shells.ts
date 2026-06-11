/** Extra grid wrapper classes per skin (menu flow, glass tray, etc.). */
export const SKIN_GRID_SHELL: Record<string, string> = {
  "skin.atelier": "skin-blocks-atelier-index",
  "skin.base": "skin-blocks-base-bento",
  "skin.form": "skin-blocks-form-program",
  "skin.chalk": "skin-blocks-chalk-lesson",
  "skin.blueprint": "skin-blocks-blueprint-schedule",
  "skin.rounds": "skin-blocks-rounds-care",
  "skin.verse": "skin-blocks-verse-chapters",
  "skin.ledger": "skin-blocks-ledger-entries",
  "skin.encore": "skin-blocks-glass-tray",
  "skin.plate": "skin-blocks-plate-courses",
  "skin.brief": "skin-blocks-brief-exhibits",
  "skin.lens": "skin-blocks-lens-contact",
  "skin.stage": "skin-blocks-stage-deck",
};

export function skinGridShellClass(skinId: string): string | undefined {
  return SKIN_GRID_SHELL[skinId];
}
