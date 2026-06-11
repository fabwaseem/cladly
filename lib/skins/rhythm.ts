import { DEFAULT_SKIN_ID } from "@/lib/skins/registry";
import type { BlockType } from "@/lib/blocks/types";

export type RhythmMode = "none" | "stagger" | "alternate-align" | "section-break";

const SKIN_RHYTHM: Record<string, RhythmMode> = {
  [DEFAULT_SKIN_ID]: "alternate-align",
  "skin.atelier": "none",
  "skin.plate": "none",
  "skin.verse": "alternate-align",
  "skin.brief": "none",
  "skin.chalk": "section-break",
  "skin.blueprint": "none",
  "skin.terminal": "none",
  "skin.ledger": "none",
  "skin.form": "none",
  "skin.rounds": "none",
  "skin.lens": "none",
  "skin.stage": "none",
};

const SECTION_BREAK_TYPES: BlockType[] = ["banner", "divider", "quote"];

export function getRhythmClasses(
  skinId: string,
  index: number,
  blockType: BlockType,
): string[] {
  const mode = SKIN_RHYTHM[skinId] ?? SKIN_RHYTHM[DEFAULT_SKIN_ID];
  const classes: string[] = [];

  switch (mode) {
    case "stagger":
      classes.push(index % 2 === 0 ? "skin-rhythm-stagger-start" : "skin-rhythm-stagger-end");
      break;
    case "alternate-align":
      classes.push(
        index % 3 === 0
          ? "skin-rhythm-align-start"
          : index % 3 === 1
            ? "skin-rhythm-align-center"
            : "skin-rhythm-align-end",
      );
      break;
    case "section-break":
      if (SECTION_BREAK_TYPES.includes(blockType) || (index > 0 && index % 4 === 0)) {
        classes.push("skin-rhythm-section-break");
      }
      break;
    default:
      break;
  }

  return classes;
}
