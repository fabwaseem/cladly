import { BlockRenderer } from "@/components/bio/blocks/block-renderer";
import { SkinBlockIndex } from "@/components/skins/shared/skin-block-index";
import { getBlockSpan, spanToClass } from "@/lib/skins/block-spans";
import { skinBlockTokenStyle } from "@/lib/skins/block-tokens";
import { skinGridShellClass } from "@/lib/skins/grid-shells";
import {
  getSkinLayout,
  layoutGapClass,
  layoutGridClass,
} from "@/lib/skins/layouts";
import { getRhythmClasses } from "@/lib/skins/rhythm";
import type { BioProfile } from "@/lib/skins/types";
import { getBlockZone, zoneClass } from "@/lib/skins/zones";
import { cn } from "@/lib/utils";

export type SkinBlocksProps = {
  profile: BioProfile;
  className?: string;
  /** Content shown when there are no blocks. */
  empty?: React.ReactNode;
  /** Optional label rendered above the grid (skin-specific section titles). */
  sectionLabel?: React.ReactNode;
  /** Omit blocks already rendered in the skin shell (e.g. lens hero image). */
  excludeBlockIds?: string[];
};

export function SkinBlocks({
  profile,
  className,
  empty,
  sectionLabel,
  excludeBlockIds = [],
}: SkinBlocksProps) {
  const layout = getSkinLayout(profile.skinId);
  const exclude = new Set(excludeBlockIds);
  const blocks = profile.blocks.filter((block) => !exclude.has(block.id));

  if (blocks.length === 0) {
    return empty ? <>{empty}</> : null;
  }

  const gridShell = skinGridShellClass(profile.skinId);

  return (
    <div
      className={cn("skin-blocks-root", className)}
      data-skin={profile.skinId}
      data-layout={layout.mode}
      style={skinBlockTokenStyle(profile.skinId)}
    >
      {sectionLabel ? (
        <div className="skin-blocks-section-label mb-3">{sectionLabel}</div>
      ) : null}

      <div
        className={cn(
          layoutGridClass(layout.mode),
          layoutGapClass(layout.gap),
          gridShell,
        )}
      >
        {blocks.map((block, index) => {
          const span = getBlockSpan(block.type, layout.mode, index, profile.skinId);
          const cellClass = spanToClass(span, layout.mode, index, profile.skinId);
          const zone = getBlockZone(profile.skinId, index);
          const rhythm = getRhythmClasses(profile.skinId, index, block.type);
          const isFirstButton =
            profile.skinId === "skin.stage" &&
            block.type === "button" &&
            blocks.findIndex((b) => b.type === "button") === index;

          return (
            <div
              key={block.id}
              className={cn(
                "skin-block-cell",
                cellClass,
                zoneClass(zone),
                rhythm,
                isFirstButton && "skin-stage-first-button",
              )}
              data-block-type={block.type}
              data-block-index={index}
              data-zone={zone}
            >
              <SkinBlockIndex skinId={profile.skinId} index={index} />
              <div className="skin-block-content min-w-0 flex-1">
                <BlockRenderer
                  block={block}
                  username={profile.username}
                  preview={profile.preview}
                  skinId={profile.skinId}
                  blockIndex={index}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
