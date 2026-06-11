import { DEFAULT_SKIN_ID } from "@/lib/skins/registry";

export type BlockZone = "hero" | "primary" | "tail";

type ZoneConfig = {
  /** First block gets hero treatment when layout supports it. */
  heroFirst: boolean;
  /** Blocks 1..primaryUntil-1 use dense grid; rest use compact tail. */
  primaryUntil: number;
};

const DEFAULT_ZONE: ZoneConfig = { heroFirst: true, primaryUntil: 6 };

const SKIN_ZONES: Record<string, ZoneConfig> = {
  [DEFAULT_SKIN_ID]: { heroFirst: true, primaryUntil: 6 },
  "skin.rounds": { heroFirst: true, primaryUntil: 5 },
  "skin.stage": { heroFirst: true, primaryUntil: 6 },
  "skin.encore": { heroFirst: true, primaryUntil: 5 },
  "skin.form": { heroFirst: true, primaryUntil: 4 },
  "skin.atelier": { heroFirst: true, primaryUntil: 5 },
  "skin.lens": { heroFirst: false, primaryUntil: 4 },
  "skin.plate": { heroFirst: false, primaryUntil: 5 },
  "skin.brief": { heroFirst: false, primaryUntil: 5 },
  "skin.chalk": { heroFirst: false, primaryUntil: 4 },
  "skin.blueprint": { heroFirst: false, primaryUntil: 5 },
  "skin.verse": { heroFirst: false, primaryUntil: 5 },
  "skin.ledger": { heroFirst: false, primaryUntil: 8 },
  "skin.terminal": { heroFirst: false, primaryUntil: 99 },
};

export function getBlockZone(skinId: string, index: number): BlockZone {
  const config = SKIN_ZONES[skinId] ?? DEFAULT_ZONE;

  if (config.heroFirst && index === 0) {
    return "hero";
  }

  if (index < config.primaryUntil) {
    return "primary";
  }

  return "tail";
}

export function zoneClass(zone: BlockZone): string {
  return `skin-zone-${zone}`;
}
