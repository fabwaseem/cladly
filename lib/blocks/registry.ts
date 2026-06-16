import type { BlockConfigMap, BlockData, BlockType } from "@/lib/blocks/types";

export type BlockCategory = "essentials" | "media" | "commerce" | "capture";

export const BLOCK_CATEGORIES: { id: BlockCategory; label: string }[] = [
  { id: "essentials", label: "Essentials" },
  { id: "media", label: "Media & Embeds" },
  { id: "commerce", label: "Commerce & Booking" },
  { id: "capture", label: "Audience & Forms" },
];

export type BlockMeta<T extends BlockType = BlockType> = {
  type: T;
  name: string;
  description: string;
  category: BlockCategory;
  defaultConfig: BlockConfigMap[T];
  /** Per-page cap for this block type (defaults to unlimited within MAX_BLOCKS). */
  maxPerProfile?: number;
};

const META: { [T in BlockType]: BlockMeta<T> } = {
  link: {
    type: "link",
    name: "Link",
    description: "A classic link button to any site or social profile.",
    category: "essentials",
    defaultConfig: { platform: "custom", title: "", url: "" },
  },
  linkGroup: {
    type: "linkGroup",
    name: "Links Group",
    description:
      "A titled section with multiple link buttons stacked together.",
    category: "essentials",
    defaultConfig: { items: [{ platform: "custom", title: "", url: "" }] },
  },
  button: {
    type: "button",
    name: "Button",
    description: "A call-to-action button with custom style and size.",
    category: "essentials",
    defaultConfig: { label: "", url: "", variant: "fill", size: "md" },
  },
  buttonGroup: {
    type: "buttonGroup",
    name: "Buttons Group",
    description:
      "Multiple CTAs sharing the same style — stack or side-by-side.",
    category: "essentials",
    defaultConfig: {
      variant: "fill",
      size: "md",
      layout: "stack",
      items: [{ label: "", url: "" }],
    },
  },
  text: {
    type: "text",
    name: "Text",
    description: "A heading or paragraph to introduce a section.",
    category: "essentials",
    defaultConfig: { content: "", style: "heading", align: "center" },
  },
  image: {
    type: "image",
    name: "Image",
    description: "A single image with optional caption and link.",
    category: "media",
    defaultConfig: { url: "", alt: "" },
  },
  divider: {
    type: "divider",
    name: "Divider",
    description: "A line, dots, or empty space between sections.",
    category: "essentials",
    defaultConfig: { style: "line", spacing: "md" },
  },
  gallery: {
    type: "gallery",
    name: "Portfolio",
    description: "A grid of images to showcase your work.",
    category: "media",
    defaultConfig: { columns: 2, items: [] },
  },
  video: {
    type: "video",
    name: "Video",
    description: "Embed a YouTube or Vimeo video.",
    category: "media",
    defaultConfig: { url: "" },
  },
  music: {
    type: "music",
    name: "Music",
    description: "Embed a Spotify or SoundCloud player.",
    category: "media",
    defaultConfig: { url: "" },
  },
  map: {
    type: "map",
    name: "Map",
    description: "Show your location with an embedded map.",
    category: "media",
    defaultConfig: { address: "", zoom: 14 },
  },
  product: {
    type: "product",
    name: "Product",
    description: "A product card with image, price, and buy link.",
    category: "commerce",
    defaultConfig: {
      title: "",
      price: "",
      currency: "USD",
      buyUrl: "",
    },
  },
  calendar: {
    type: "calendar",
    name: "Calendar",
    description: "Let visitors book time via Calendly or Cal.com.",
    category: "commerce",
    defaultConfig: { url: "", mode: "link" },
  },
  social: {
    type: "social",
    name: "Social Icons",
    description: "A compact row of your social profile icons.",
    category: "essentials",
    defaultConfig: { items: [] },
    maxPerProfile: 1,
  },
  faq: {
    type: "faq",
    name: "FAQ",
    description: "Expandable questions and answers.",
    category: "essentials",
    defaultConfig: { items: [] },
  },
  countdown: {
    type: "countdown",
    name: "Countdown",
    description: "Count down to a launch, drop, or event.",
    category: "capture",
    defaultConfig: { title: "", targetDate: "", showLabels: true },
  },
  newsletter: {
    type: "newsletter",
    name: "Newsletter",
    description: "Collect emails from visitors. Shows up in Audience.",
    category: "capture",
    defaultConfig: {
      title: "Stay in the loop",
      description: "Get updates straight to your inbox.",
      buttonLabel: "Subscribe",
    },
    maxPerProfile: 1,
  },
  contact: {
    type: "contact",
    name: "Contact Form",
    description: "Let visitors send you a message. Replies land in Audience.",
    category: "capture",
    defaultConfig: {
      title: "Get in touch",
      collectName: true,
      collectPhone: false,
      buttonLabel: "Send message",
    },
    maxPerProfile: 1,
  },
  banner: {
    type: "banner",
    name: "Banner",
    description: "A highlight strip for announcements, drops, or promos.",
    category: "essentials",
    defaultConfig: { title: "", style: "accent" },
  },
  quote: {
    type: "quote",
    name: "Quote",
    description: "A testimonial or pull quote with optional attribution.",
    category: "essentials",
    defaultConfig: { quote: "", align: "center" },
  },
  stats: {
    type: "stats",
    name: "Stats",
    description: "Show off numbers — followers, clients, years, and more.",
    category: "essentials",
    defaultConfig: {
      items: [
        { value: "10K+", label: "Followers" },
        { value: "50+", label: "Projects" },
      ],
    },
  },
  download: {
    type: "download",
    name: "Download",
    description: "A file or resource card with a download button.",
    category: "commerce",
    defaultConfig: { title: "", fileUrl: "", buttonLabel: "Download" },
  },
};

export const BLOCK_METAS = Object.values(META) as BlockMeta[];

export function getBlockMeta(type: BlockType): BlockMeta {
  return META[type];
}

export const MAX_BLOCKS = 40;

/** Title shown in the editor list row. */
export function blockDisplayTitle(block: BlockData): string {
  switch (block.type) {
    case "link":
      return block.config.title || "Link";
    case "linkGroup":
      return block.config.title || "Links Group";
    case "button":
      return block.config.label || "Button";
    case "buttonGroup":
      return block.config.title || "Buttons Group";
    case "text": {
      const text = block.config.content.trim();
      return text
        ? text.length > 40
          ? `${text.slice(0, 40)}…`
          : text
        : "Text";
    }
    case "image":
      return block.config.caption || block.config.alt || "Image";
    case "divider":
      return "Divider";
    case "gallery":
      return block.config.title || "Portfolio";
    case "video":
      return block.config.title || "Video";
    case "music":
      return "Music";
    case "map":
      return block.config.label || block.config.address || "Map";
    case "product":
      return block.config.title ? `Product — ${block.config.title}` : "Product";
    case "calendar":
      return block.config.title || "Calendar";
    case "social":
      return "Social Icons";
    case "faq":
      return block.config.title || "FAQ";
    case "countdown":
      return block.config.title || "Countdown";
    case "newsletter":
      return block.config.title || "Newsletter";
    case "contact":
      return block.config.title || "Contact Form";
    case "banner":
      return block.config.title || "Banner";
    case "quote":
      return block.config.author
        ? `“${block.config.quote.slice(0, 24)}…”`
        : block.config.quote.slice(0, 40) || "Quote";
    case "stats":
      return block.config.title || "Stats";
    case "download":
      return block.config.title || "Download";
  }
}

/** Secondary line shown in the editor list row. */
export function blockSummary(block: BlockData): string {
  const stripProtocol = (url: string) => url.replace(/^https?:\/\//, "");

  switch (block.type) {
    case "link":
      return stripProtocol(block.config.url);
    case "linkGroup":
      return `${block.config.items.length} ${block.config.items.length === 1 ? "link" : "links"}`;
    case "button":
      return stripProtocol(block.config.url);
    case "buttonGroup":
      return `${block.config.items.length} ${block.config.items.length === 1 ? "button" : "buttons"}`;
    case "text":
      return block.config.style === "paragraph" ? "Paragraph" : "Heading";
    case "image":
      return stripProtocol(block.config.url);
    case "divider":
      return block.config.style === "space" ? "Spacer" : block.config.style;
    case "gallery":
      return `${block.config.items.length} ${block.config.items.length === 1 ? "image" : "images"}`;
    case "video":
      return stripProtocol(block.config.url);
    case "music":
      return stripProtocol(block.config.url);
    case "map":
      return block.config.address;
    case "product":
      return `${block.config.currency} ${block.config.price}`;
    case "calendar":
      return stripProtocol(block.config.url);
    case "social":
      return `${block.config.items.length} ${block.config.items.length === 1 ? "profile" : "profiles"}`;
    case "faq":
      return `${block.config.items.length} ${block.config.items.length === 1 ? "question" : "questions"}`;
    case "countdown":
      return block.config.targetDate
        ? new Date(block.config.targetDate).toLocaleDateString()
        : "No date set";
    case "newsletter":
      return "Collects emails";
    case "contact":
      return "Collects messages";
    case "banner":
      return block.config.style;
    case "quote":
      return block.config.author ?? "Testimonial";
    case "stats":
      return block.config.items.map((item) => item.value).join(" · ");
    case "download":
      return stripProtocol(block.config.fileUrl);
  }
}
