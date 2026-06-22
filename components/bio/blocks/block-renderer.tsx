import {
  ButtonBlock,
  ButtonGroupBlock,
  DownloadBlock,
  LinkBlock,
  LinkGroupBlock,
  ProductBlock,
  SocialBlock,
} from "@/components/bio/blocks/action-blocks";
import {
  BannerBlock,
  DividerBlock,
  FaqBlock,
  GalleryBlock,
  ImageBlock,
  QuoteBlock,
  StatsBlock,
  TextBlock,
} from "@/components/bio/blocks/content-blocks";
import { ContactBlock } from "@/components/bio/blocks/contact-block";
import { CountdownBlock } from "@/components/bio/blocks/countdown-block";
import {
  EmbedBlock,
  MapBlock,
  MusicBlock,
  VideoBlock,
} from "@/components/bio/blocks/embed-blocks";
import { NewsletterBlock } from "@/components/bio/blocks/newsletter-block";
import { blockActionAppearance, blockAppearanceAttr } from "@/lib/blocks/appearance";
import { blockShellAttrs } from "@/lib/blocks/block-shell-attrs";
import { DEFAULT_SKIN_ID } from "@/lib/skins/registry";
import { blockVariantClass, getBlockVariant } from "@/lib/skins/block-variants";
import type { BioBlock } from "@/lib/skins/types";
import { cn } from "@/lib/utils";

export type BlockRendererProps = {
  block: BioBlock;
  username: string;
  skinId?: string;
  blockIndex?: number;
  /** Eager-load the first above-the-fold image for LCP. */
  imagePriority?: boolean;
  /** Phone-preview mode — capture forms simulate success. */
  preview?: boolean;
};

function BioBlockShell({
  block,
  skinId,
  children,
}: {
  block: BioBlock;
  skinId: string;
  children: React.ReactNode;
}) {
  const variant = getBlockVariant(skinId, block.type);
  const appearanceAttr = blockAppearanceAttr(blockActionAppearance(block));
  const configAttrs = blockShellAttrs(block);

  return (
    <div
      className={cn("bio-block min-w-0", blockVariantClass(variant))}
      data-block-type={block.type}
      data-block-variant={variant}
      {...(appearanceAttr ? { "data-block-appearance": appearanceAttr } : {})}
      {...configAttrs}
    >
      {children}
    </div>
  );
}

export function BlockRenderer({
  block,
  username,
  skinId = DEFAULT_SKIN_ID,
  blockIndex = 0,
  imagePriority = false,
  preview,
}: BlockRendererProps) {
  const variant = getBlockVariant(skinId, block.type);

  switch (block.type) {
    case "link":
      return (
        <BioBlockShell block={block} skinId={skinId}>
          <LinkBlock
            config={block.config}
            variant={variant}
            blockIndex={blockIndex}
          />
        </BioBlockShell>
      );
    case "linkGroup":
      return (
        <BioBlockShell block={block} skinId={skinId}>
          <LinkGroupBlock config={block.config} variant={variant} preview={preview} />
        </BioBlockShell>
      );
    case "button":
      return (
        <BioBlockShell block={block} skinId={skinId}>
          <ButtonBlock config={block.config} variant={variant} />
        </BioBlockShell>
      );
    case "buttonGroup":
      return (
        <BioBlockShell block={block} skinId={skinId}>
          <ButtonGroupBlock config={block.config} variant={variant} />
        </BioBlockShell>
      );
    case "text":
      return (
        <BioBlockShell block={block} skinId={skinId}>
          <TextBlock config={block.config} />
        </BioBlockShell>
      );
    case "image":
      return (
        <BioBlockShell block={block} skinId={skinId}>
          <ImageBlock
            config={block.config}
            variant={variant}
            priority={imagePriority}
          />
        </BioBlockShell>
      );
    case "divider":
      return (
        <BioBlockShell block={block} skinId={skinId}>
          <DividerBlock config={block.config} />
        </BioBlockShell>
      );
    case "gallery":
      return (
        <BioBlockShell block={block} skinId={skinId}>
          <GalleryBlock config={block.config} variant={variant} />
        </BioBlockShell>
      );
    case "video":
      return (
        <BioBlockShell block={block} skinId={skinId}>
          <VideoBlock config={block.config} variant={variant} />
        </BioBlockShell>
      );
    case "music":
      return (
        <BioBlockShell block={block} skinId={skinId}>
          <MusicBlock config={block.config} />
        </BioBlockShell>
      );
    case "map":
      return (
        <BioBlockShell block={block} skinId={skinId}>
          <MapBlock config={block.config} />
        </BioBlockShell>
      );
    case "product":
      return (
        <BioBlockShell block={block} skinId={skinId}>
          <ProductBlock config={block.config} variant={variant} />
        </BioBlockShell>
      );
    case "embed":
      return (
        <BioBlockShell block={block} skinId={skinId}>
          <EmbedBlock config={block.config} />
        </BioBlockShell>
      );
    case "social":
      return (
        <BioBlockShell block={block} skinId={skinId}>
          <SocialBlock config={block.config} variant={variant} preview={preview} />
        </BioBlockShell>
      );
    case "faq":
      return (
        <BioBlockShell block={block} skinId={skinId}>
          <FaqBlock config={block.config} />
        </BioBlockShell>
      );
    case "countdown":
      return (
        <BioBlockShell block={block} skinId={skinId}>
          <CountdownBlock config={block.config} />
        </BioBlockShell>
      );
    case "newsletter":
      return (
        <BioBlockShell block={block} skinId={skinId}>
          <NewsletterBlock
            config={block.config}
            username={username}
            preview={preview}
          />
        </BioBlockShell>
      );
    case "contact":
      return (
        <BioBlockShell block={block} skinId={skinId}>
          <ContactBlock
            blockId={block.id}
            config={block.config}
            username={username}
            preview={preview}
          />
        </BioBlockShell>
      );
    case "banner":
      return (
        <BioBlockShell block={block} skinId={skinId}>
          <BannerBlock config={block.config} />
        </BioBlockShell>
      );
    case "quote":
      return (
        <BioBlockShell block={block} skinId={skinId}>
          <QuoteBlock config={block.config} />
        </BioBlockShell>
      );
    case "stats":
      return (
        <BioBlockShell block={block} skinId={skinId}>
          <StatsBlock config={block.config} variant={variant} />
        </BioBlockShell>
      );
    case "download":
      return (
        <BioBlockShell block={block} skinId={skinId}>
          <DownloadBlock config={block.config} variant={variant} />
        </BioBlockShell>
      );
    default:
      return null;
  }
}
