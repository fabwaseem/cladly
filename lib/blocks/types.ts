/**
 * Block type ids + per-type config shapes. Shared by the editor, the API
 * validation layer, and the public bio renderers.
 */

export type BlockType =
  | "link"
  | "linkGroup"
  | "button"
  | "buttonGroup"
  | "text"
  | "image"
  | "divider"
  | "gallery"
  | "video"
  | "music"
  | "map"
  | "product"
  | "calendar"
  | "social"
  | "faq"
  | "countdown"
  | "newsletter"
  | "contact"
  | "banner"
  | "quote"
  | "stats"
  | "download";

import type { ActionBlockAppearance } from "@/lib/blocks/appearance";

export type LinkBlockConfig = {
  platform: string;
  title: string;
  url: string;
  appearance?: ActionBlockAppearance;
};

export type LinkGroupBlockConfig = {
  title?: string;
  description?: string;
  appearance?: ActionBlockAppearance;
  items: LinkBlockConfig[];
};

export type ButtonBlockConfig = {
  label: string;
  url: string;
  variant: "fill" | "outline" | "soft";
  size: "md" | "lg";
  appearance?: ActionBlockAppearance;
};

export type ButtonGroupItem = {
  label: string;
  url: string;
};

export type ButtonGroupBlockConfig = {
  title?: string;
  variant: "fill" | "outline" | "soft";
  size: "md" | "lg";
  layout: "stack" | "grid";
  appearance?: ActionBlockAppearance;
  items: ButtonGroupItem[];
};

export type TextBlockConfig = {
  content: string;
  style: "heading" | "subheading" | "paragraph";
  align: "left" | "center" | "right";
};

export type ImageBlockConfig = {
  url: string;
  alt: string;
  caption?: string;
  linkUrl?: string;
  radius: "none" | "md" | "xl";
};

export type DividerBlockConfig = {
  style: "line" | "dots" | "space";
  spacing: "sm" | "md" | "lg";
};

export type GalleryItem = {
  imageUrl: string;
  title?: string;
  linkUrl?: string;
};

export type GalleryBlockConfig = {
  title?: string;
  columns: 2 | 3;
  items: GalleryItem[];
};

export type VideoBlockConfig = {
  /** YouTube or Vimeo URL. */
  url: string;
  title?: string;
};

export type MusicBlockConfig = {
  /** Spotify, SoundCloud, or Apple Music URL. */
  url: string;
};

export type MapBlockConfig = {
  address: string;
  label?: string;
  zoom: number;
};

export type ProductBlockConfig = {
  title: string;
  description?: string;
  imageUrl?: string;
  price: string;
  currency: string;
  buyUrl: string;
  buttonLabel?: string;
  appearance?: ActionBlockAppearance;
};

export type CalendarBlockConfig = {
  /** Calendly / Cal.com (or any booking) URL. */
  url: string;
  title?: string;
  mode: "embed" | "link";
  appearance?: ActionBlockAppearance;
};

export type SocialBlockItem = {
  platform: string;
  url: string;
};

export type SocialBlockConfig = {
  items: SocialBlockItem[];
};

export type FaqItem = {
  question: string;
  answer: string;
};

export type FaqBlockConfig = {
  title?: string;
  items: FaqItem[];
};

export type CountdownBlockConfig = {
  title: string;
  /** ISO datetime string. */
  targetDate: string;
  showLabels: boolean;
};

export type NewsletterBlockConfig = {
  title: string;
  description?: string;
  buttonLabel: string;
};

export type ContactBlockConfig = {
  title: string;
  description?: string;
  collectName: boolean;
  collectPhone: boolean;
  buttonLabel: string;
};

export type BannerBlockConfig = {
  title: string;
  message?: string;
  url?: string;
  buttonLabel?: string;
  style: "accent" | "neutral" | "dark";
};

export type QuoteBlockConfig = {
  quote: string;
  author?: string;
  role?: string;
  align: "left" | "center";
};

export type StatItem = {
  value: string;
  label: string;
};

export type StatsBlockConfig = {
  title?: string;
  items: StatItem[];
};

export type DownloadBlockConfig = {
  title: string;
  description?: string;
  fileUrl: string;
  buttonLabel: string;
  appearance?: ActionBlockAppearance;
};

export type BlockConfigMap = {
  link: LinkBlockConfig;
  linkGroup: LinkGroupBlockConfig;
  button: ButtonBlockConfig;
  buttonGroup: ButtonGroupBlockConfig;
  text: TextBlockConfig;
  image: ImageBlockConfig;
  divider: DividerBlockConfig;
  gallery: GalleryBlockConfig;
  video: VideoBlockConfig;
  music: MusicBlockConfig;
  map: MapBlockConfig;
  product: ProductBlockConfig;
  calendar: CalendarBlockConfig;
  social: SocialBlockConfig;
  faq: FaqBlockConfig;
  countdown: CountdownBlockConfig;
  newsletter: NewsletterBlockConfig;
  contact: ContactBlockConfig;
  banner: BannerBlockConfig;
  quote: QuoteBlockConfig;
  stats: StatsBlockConfig;
  download: DownloadBlockConfig;
};

export type BlockConfig = BlockConfigMap[BlockType];

/** Discriminated block value used across DTOs and bio rendering. */
export type BlockData = {
  [T in BlockType]: { id: string; type: T; config: BlockConfigMap[T] };
}[BlockType];

export const BLOCK_TYPES = [
  "link",
  "linkGroup",
  "button",
  "buttonGroup",
  "text",
  "image",
  "divider",
  "gallery",
  "video",
  "music",
  "map",
  "product",
  "calendar",
  "social",
  "faq",
  "countdown",
  "newsletter",
  "contact",
  "banner",
  "quote",
  "stats",
  "download",
] as const satisfies readonly BlockType[];

export function isBlockType(value: string): value is BlockType {
  return (BLOCK_TYPES as readonly string[]).includes(value);
}

/** Blocks whose primary action is an outbound URL (click-tracked). */
export function blockTrackedUrls(block: BlockData): { url: string }[] {
  switch (block.type) {
    case "link":
    case "button":
      return [{ url: block.config.url }];
    case "linkGroup":
      return block.config.items.map((item) => ({ url: item.url }));
    case "buttonGroup":
      return block.config.items.map((item) => ({ url: item.url }));
    case "product":
      return [{ url: block.config.buyUrl }];
    case "calendar":
      return [{ url: block.config.url }];
    case "social":
      return block.config.items.map((item) => ({ url: item.url }));
    case "banner":
      return block.config.url ? [{ url: block.config.url }] : [];
    case "download":
      return [{ url: block.config.fileUrl }];
    default:
      return [];
  }
}
