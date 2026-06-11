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
import type { BioBlock } from "@/lib/skins/types";

export type BlockRendererProps = {
  block: BioBlock;
  username: string;
  /** Phone-preview mode — capture forms simulate success. */
  preview?: boolean;
};

function BioBlockShell({
  type,
  children,
}: {
  type: BioBlock["type"];
  children: React.ReactNode;
}) {
  return (
    <div className="bio-block min-w-0" data-block-type={type}>
      {children}
    </div>
  );
}

export function BlockRenderer({ block, username, preview }: BlockRendererProps) {
  switch (block.type) {
    case "link":
      return (
        <BioBlockShell type="link">
          <LinkBlock config={block.config} />
        </BioBlockShell>
      );
    case "linkGroup":
      return (
        <BioBlockShell type="linkGroup">
          <LinkGroupBlock config={block.config} />
        </BioBlockShell>
      );
    case "button":
      return (
        <BioBlockShell type="button">
          <ButtonBlock config={block.config} />
        </BioBlockShell>
      );
    case "buttonGroup":
      return (
        <BioBlockShell type="buttonGroup">
          <ButtonGroupBlock config={block.config} />
        </BioBlockShell>
      );
    case "text":
      return (
        <BioBlockShell type="text">
          <TextBlock config={block.config} />
        </BioBlockShell>
      );
    case "image":
      return (
        <BioBlockShell type="image">
          <ImageBlock config={block.config} />
        </BioBlockShell>
      );
    case "divider":
      return (
        <BioBlockShell type="divider">
          <DividerBlock config={block.config} />
        </BioBlockShell>
      );
    case "gallery":
      return (
        <BioBlockShell type="gallery">
          <GalleryBlock config={block.config} />
        </BioBlockShell>
      );
    case "video":
      return (
        <BioBlockShell type="video">
          <VideoBlock config={block.config} />
        </BioBlockShell>
      );
    case "music":
      return (
        <BioBlockShell type="music">
          <MusicBlock config={block.config} />
        </BioBlockShell>
      );
    case "map":
      return (
        <BioBlockShell type="map">
          <MapBlock config={block.config} />
        </BioBlockShell>
      );
    case "product":
      return (
        <BioBlockShell type="product">
          <ProductBlock config={block.config} />
        </BioBlockShell>
      );
    case "calendar":
      return (
        <BioBlockShell type="calendar">
          <CalendarBlock config={block.config} />
        </BioBlockShell>
      );
    case "social":
      return (
        <BioBlockShell type="social">
          <SocialBlock config={block.config} />
        </BioBlockShell>
      );
    case "faq":
      return (
        <BioBlockShell type="faq">
          <FaqBlock config={block.config} />
        </BioBlockShell>
      );
    case "countdown":
      return (
        <BioBlockShell type="countdown">
          <CountdownBlock config={block.config} />
        </BioBlockShell>
      );
    case "newsletter":
      return (
        <BioBlockShell type="newsletter">
          <NewsletterBlock
            config={block.config}
            username={username}
            preview={preview}
          />
        </BioBlockShell>
      );
    case "contact":
      return (
        <BioBlockShell type="contact">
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
        <BioBlockShell type="banner">
          <BannerBlock config={block.config} />
        </BioBlockShell>
      );
    case "quote":
      return (
        <BioBlockShell type="quote">
          <QuoteBlock config={block.config} />
        </BioBlockShell>
      );
    case "stats":
      return (
        <BioBlockShell type="stats">
          <StatsBlock config={block.config} />
        </BioBlockShell>
      );
    case "download":
      return (
        <BioBlockShell type="download">
          <DownloadBlock config={block.config} />
        </BioBlockShell>
      );
    default:
      return null;
  }
}
