import {
  BLOCK_ROUNDNESS_DEFAULT,
  BLOCK_SPACING_DEFAULT,
  BLOCKS_PANEL_PADDING_DEFAULT,
  BLOCKS_PANEL_ROUNDNESS_DEFAULT,
  clampBlockRoundness,
  clampBlockSpacing,
  clampBlocksPanelPadding,
  type SkinLayoutTokens,
} from "@/lib/skins/tokens";

const DEFAULT_LAYOUT: SkinLayoutTokens = {
  avatarShape: "circle",
  avatarSize: "lg",
  blockRoundness: BLOCK_ROUNDNESS_DEFAULT,
  blockSpacing: BLOCK_SPACING_DEFAULT,
  blocksPanel: false,
  blocksPanelRoundness: BLOCKS_PANEL_ROUNDNESS_DEFAULT,
  blocksPanelPadding: BLOCKS_PANEL_PADDING_DEFAULT,
  contentWidth: "md",
  headerLayout: "centered",
  motionLevel: "subtle",
};

type LegacyLayout = Partial<SkinLayoutTokens> & {
  blockShape?: string;
  blockRoundnessCustom?: number;
  blockRoundness?: number | string;
  blockSpacing?: number | string;
};

function legacyRoundnessToPx(raw: LegacyLayout): number {
  if (typeof raw.blockRoundness === "number") {
    return clampBlockRoundness(raw.blockRoundness);
  }

  if (typeof raw.blockRoundnessCustom === "number") {
    return clampBlockRoundness(raw.blockRoundnessCustom);
  }

  if (typeof raw.blockRoundness === "string") {
    switch (raw.blockRoundness) {
      case "pill":
        return 32;
      case "square":
        return 0;
      case "custom":
        return BLOCK_ROUNDNESS_DEFAULT;
      case "rounded":
        return BLOCK_ROUNDNESS_DEFAULT;
      default:
        break;
    }
  }

  if (raw.blockShape) {
    switch (raw.blockShape) {
      case "pill":
        return 32;
      case "square":
        return 0;
      case "ghost":
      case "underline":
      case "rounded":
        return BLOCK_ROUNDNESS_DEFAULT;
      default:
        break;
    }
  }

  return BLOCK_ROUNDNESS_DEFAULT;
}

function legacySpacingToPx(raw: LegacyLayout): number {
  if (typeof raw.blockSpacing === "number") {
    return clampBlockSpacing(raw.blockSpacing);
  }

  if (typeof raw.blockSpacing === "string") {
    switch (raw.blockSpacing) {
      case "compact":
        return 8;
      case "relaxed":
        return 16;
      case "normal":
        return BLOCK_SPACING_DEFAULT;
      default:
        break;
    }
  }

  return BLOCK_SPACING_DEFAULT;
}

export function normalizeLayoutTokens(raw?: LegacyLayout | null): SkinLayoutTokens {
  const merged: LegacyLayout = { ...DEFAULT_LAYOUT, ...raw };

  delete merged.blockShape;
  delete merged.blockRoundnessCustom;

  return {
    avatarShape: merged.avatarShape ?? "circle",
    avatarSize: merged.avatarSize ?? "lg",
    blockRoundness: legacyRoundnessToPx(merged),
    blockSpacing: legacySpacingToPx(merged),
    blocksPanel: merged.blocksPanel ?? false,
    blocksPanelRoundness: clampBlockRoundness(
      merged.blocksPanelRoundness ?? BLOCKS_PANEL_ROUNDNESS_DEFAULT,
    ),
    blocksPanelPadding: clampBlocksPanelPadding(
      merged.blocksPanelPadding ?? BLOCKS_PANEL_PADDING_DEFAULT,
    ),
    contentWidth: merged.contentWidth ?? "md",
    headerLayout: merged.headerLayout ?? "centered",
    motionLevel: merged.motionLevel ?? "subtle",
  };
}
