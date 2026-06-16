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
  CalendarBlock,
  MapBlock,
  MusicBlock,
  VideoBlock,
} from "@/components/bio/blocks/embed-blocks";
import { NewsletterBlock } from "@/components/bio/blocks/newsletter-block";
import {
  blockAppearanceAttr,
  type ActionBlockAppearance,
} from "@/lib/blocks/appearance";
import { DEFAULT_SKIN_ID } from "@/lib/skins/registry";
import { blockVariantClass, getBlockVariant } from "@/lib/skins/block-variants";
import type { BioBlock } from "@/lib/skins/types";
import { cn } from "@/lib/utils";

export type BlockRendererProps = {
  block: BioBlock;
  username: string;
  skinId?: string;
  blockIndex?: number;
  /** Phone-preview mode — capture forms simulate success. */
  preview?: boolean;
};

function BioBlockShell({
  type,
  skinId,
  appearance,
  children,
}: {
  type: BioBlock["type"];
  skinId: string;
  appearance?: ActionBlockAppearance;
  children: React.ReactNode;
}) {
  const variant = getBlockVariant(skinId, type);
  const appearanceAttr = blockAppearanceAttr(appearance);

  return (
    <div
      className={cn("bio-block min-w-0", blockVariantClass(variant))}
      data-block-type={type}
      data-block-variant={variant}
      {...(appearanceAttr ? { "data-block-appearance": appearanceAttr } : {})}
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
  preview,
}: BlockRendererProps) {
  const variant = getBlockVariant(skinId, block.type);

  switch (block.type) {
    case "link":
      return (
        <BioBlockShell
          type="link"
          skinId={skinId}
          appearance={block.config.appearance}
        >
          <LinkBlock
            config={block.config}
            variant={variant}
            blockIndex={blockIndex}
          />
        </BioBlockShell>
      );
    case "linkGroup":
      return (
        <BioBlockShell
          type="linkGroup"
          skinId={skinId}
          appearance={block.config.appearance}
        >
          <LinkGroupBlock config={block.config} variant={variant} />
        </BioBlockShell>
      );
    case "button":
      return (
        <BioBlockShell
          type="button"
          skinId={skinId}
          appearance={block.config.appearance}
        >
          <ButtonBlock config={block.config} variant={variant} />
        </BioBlockShell>
      );
    case "buttonGroup":
      return (
        <BioBlockShell
          type="buttonGroup"
          skinId={skinId}
          appearance={block.config.appearance}
        >
          <ButtonGroupBlock config={block.config} variant={variant} />
        </BioBlockShell>
      );
    case "text":
      return (
        <BioBlockShell type="text" skinId={skinId}>
          <TextBlock config={block.config} />
        </BioBlockShell>
      );
    case "image":
      return (
        <BioBlockShell type="image" skinId={skinId}>
          <ImageBlock config={block.config} variant={variant} />
        </BioBlockShell>
      );
    case "divider":
      return (
        <BioBlockShell type="divider" skinId={skinId}>
          <DividerBlock config={block.config} />
        </BioBlockShell>
      );
    case "gallery":
      return (
        <BioBlockShell type="gallery" skinId={skinId}>
          <GalleryBlock config={block.config} variant={variant} />
        </BioBlockShell>
      );
    case "video":
      return (
        <BioBlockShell type="video" skinId={skinId}>
          <VideoBlock config={block.config} variant={variant} />
        </BioBlockShell>
      );
    case "music":
      return (
        <BioBlockShell type="music" skinId={skinId}>
          <MusicBlock config={block.config} />
        </BioBlockShell>
      );
    case "map":
      return (
        <BioBlockShell type="map" skinId={skinId}>
          <MapBlock config={block.config} />
        </BioBlockShell>
      );
    case "product":
      return (
        <BioBlockShell
          type="product"
          skinId={skinId}
          appearance={block.config.appearance}
        >
          <ProductBlock config={block.config} variant={variant} />
        </BioBlockShell>
      );
    case "calendar":
      return (
        <BioBlockShell
          type="calendar"
          skinId={skinId}
          appearance={block.config.appearance}
        >
          <CalendarBlock config={block.config} />
        </BioBlockShell>
      );
    case "social":
      return (
        <BioBlockShell type="social" skinId={skinId}>
          <SocialBlock config={block.config} variant={variant} />
        </BioBlockShell>
      );
    case "faq":
      return (
        <BioBlockShell type="faq" skinId={skinId}>
          <FaqBlock config={block.config} />
        </BioBlockShell>
      );
    case "countdown":
      return (
        <BioBlockShell type="countdown" skinId={skinId}>
          <CountdownBlock config={block.config} />
        </BioBlockShell>
      );
    case "newsletter":
      return (
        <BioBlockShell type="newsletter" skinId={skinId}>
          <NewsletterBlock
            config={block.config}
            username={username}
            preview={preview}
          />
        </BioBlockShell>
      );
    case "contact":
      return (
        <BioBlockShell type="contact" skinId={skinId}>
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
        <BioBlockShell type="banner" skinId={skinId}>
          <BannerBlock config={block.config} />
        </BioBlockShell>
      );
    case "quote":
      return (
        <BioBlockShell type="quote" skinId={skinId}>
          <QuoteBlock config={block.config} />
        </BioBlockShell>
      );
    case "stats":
      return (
        <BioBlockShell type="stats" skinId={skinId}>
          <StatsBlock config={block.config} variant={variant} />
        </BioBlockShell>
      );
    case "download":
      return (
        <BioBlockShell
          type="download"
          skinId={skinId}
          appearance={block.config.appearance}
        >
          <DownloadBlock config={block.config} variant={variant} />
        </BioBlockShell>
      );
    default:
      return null;
  }
}
