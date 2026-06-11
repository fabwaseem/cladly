import { BlockRenderer } from "@/components/bio/blocks/block-renderer";
import { getBlockSpan, spanToClass } from "@/lib/skins/block-spans";
import { skinBlockTokenStyle } from "@/lib/skins/block-tokens";
import {
  getSkinLayout,
  layoutGapClass,
  layoutGridClass,
} from "@/lib/skins/layouts";
import type { BioProfile } from "@/lib/skins/types";
import { cn } from "@/lib/utils";

export type SkinBlocksProps = {
  profile: BioProfile;
  className?: string;
  /** Content shown when there are no blocks. */
  empty?: React.ReactNode;
  /** Optional label rendered above the grid (skin-specific section titles). */
  sectionLabel?: React.ReactNode;
};

export function SkinBlocks({
  profile,
  className,
  empty,
  sectionLabel,
}: SkinBlocksProps) {
  const layout = getSkinLayout(profile.skinId);
  const blocks = profile.blocks;

  if (blocks.length === 0) {
    return empty ? <>{empty}</> : null;
  }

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
        )}
      >
        {blocks.map((block, index) => {
          const span = getBlockSpan(block.type, layout.mode, index);
          const cellClass = spanToClass(span, layout.mode, index);

          return (
            <div
              key={block.id}
              className={cn("skin-block-cell", cellClass)}
              data-block-type={block.type}
              data-block-index={index}
            >
              {profile.skinId === "skin.terminal" ? (
                <span className="skin-block-index" aria-hidden>
                  {String(index + 1).padStart(2, "0")}
                </span>
              ) : null}
              {profile.skinId === "skin.blueprint" ? (
                <span className="skin-block-index font-mono" aria-hidden>
                  D-{String(index + 1).padStart(2, "0")}
                </span>
              ) : null}
              {profile.skinId === "skin.atelier" ? (
                <span className="skin-block-index font-mono" aria-hidden>
                  {String(index + 1).padStart(2, "0")}
                </span>
              ) : null}
              {profile.skinId === "skin.verse" ? (
                <span className="skin-block-index font-serif" aria-hidden>
                  {index + 1}.
                </span>
              ) : null}
              <div className="skin-block-content min-w-0">
                <BlockRenderer
                  block={block}
                  username={profile.username}
                  preview={profile.preview}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
