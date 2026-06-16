import type { BlockDto } from "@/lib/api/types";
import type { BlockType } from "@/lib/blocks/types";

/** Block types whose text/content can inform keywords, titles, and descriptions. */
const SEO_RELEVANT_BLOCK_TYPES = new Set<BlockType>([
  "text",
  "link",
  "linkGroup",
  "button",
  "buttonGroup",
  "social",
  "faq",
  "quote",
  "banner",
  "product",
  "image",
  "gallery",
  "video",
  "stats",
  "newsletter",
  "contact",
  "map",
  "download",
]);

function truncate(text: string, max: number): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  return trimmed.length <= max ? trimmed : `${trimmed.slice(0, max)}…`;
}

function domainFromUrl(url: string): string | undefined {
  if (!url.trim()) return undefined;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return undefined;
  }
}

export type SeoBlockSnippet = {
  type: BlockType;
  [key: string]: unknown;
};

export function serializeBlockForSeo(block: BlockDto): SeoBlockSnippet | null {
  if (!block.enabled || !SEO_RELEVANT_BLOCK_TYPES.has(block.type)) {
    return null;
  }

  switch (block.type) {
    case "text":
      return {
        type: "text",
        style: block.config.style,
        content: truncate(block.config.content, 400),
      };
    case "link":
      return {
        type: "link",
        title: block.config.title || undefined,
        platform: block.config.platform,
        domain: domainFromUrl(block.config.url),
      };
    case "linkGroup":
      return {
        type: "linkGroup",
        title: block.config.title || undefined,
        description: truncate(block.config.description ?? "", 200) || undefined,
        links: block.config.items.map((item) => ({
          title: item.title || undefined,
          platform: item.platform,
          domain: domainFromUrl(item.url),
        })),
      };
    case "button":
      return {
        type: "button",
        label: block.config.label || undefined,
        domain: domainFromUrl(block.config.url),
      };
    case "buttonGroup":
      return {
        type: "buttonGroup",
        title: block.config.title || undefined,
        buttons: block.config.items.map((item) => ({
          label: item.label || undefined,
          domain: domainFromUrl(item.url),
        })),
      };
    case "social":
      return {
        type: "social",
        platforms: block.config.items.map((item) => item.platform),
      };
    case "faq":
      return {
        type: "faq",
        title: block.config.title || undefined,
        items: block.config.items.map((item) => ({
          q: truncate(item.question, 160),
          a: truncate(item.answer, 240),
        })),
      };
    case "quote":
      return {
        type: "quote",
        quote: truncate(block.config.quote, 280),
        author: block.config.author || undefined,
        role: block.config.role || undefined,
      };
    case "banner":
      return {
        type: "banner",
        title: block.config.title || undefined,
        message: truncate(block.config.message ?? "", 200) || undefined,
      };
    case "product":
      return {
        type: "product",
        title: block.config.title || undefined,
        description: truncate(block.config.description ?? "", 200) || undefined,
        price: block.config.price
          ? `${block.config.currency} ${block.config.price}`
          : undefined,
      };
    case "image":
      return {
        type: "image",
        alt: block.config.alt || undefined,
        caption: block.config.caption || undefined,
      };
    case "gallery":
      return {
        type: "gallery",
        title: block.config.title || undefined,
        items: block.config.items
          .map((item) => item.title || undefined)
          .filter(Boolean),
      };
    case "video":
      return {
        type: "video",
        title: block.config.title || undefined,
      };
    case "stats":
      return {
        type: "stats",
        title: block.config.title || undefined,
        items: block.config.items.map((item) => ({
          value: item.value,
          label: item.label,
        })),
      };
    case "newsletter":
      return {
        type: "newsletter",
        title: block.config.title || undefined,
        description: truncate(block.config.description ?? "", 160) || undefined,
      };
    case "contact":
      return {
        type: "contact",
        title: block.config.title || undefined,
        description: truncate(block.config.description ?? "", 160) || undefined,
      };
    case "map":
      return {
        type: "map",
        label: block.config.label || undefined,
        address: block.config.address || undefined,
      };
    case "download":
      return {
        type: "download",
        title: block.config.title || undefined,
        description: truncate(block.config.description ?? "", 160) || undefined,
      };
    default:
      return null;
  }
}

function stripUndefined<T extends Record<string, unknown>>(value: T): T {
  const entries = Object.entries(value).filter(([, v]) => v !== undefined);
  return Object.fromEntries(entries) as T;
}

export function serializeBlocksForSeo(blocks: BlockDto[]): SeoBlockSnippet[] {
  return blocks
    .map(serializeBlockForSeo)
    .filter((block): block is SeoBlockSnippet => block !== null)
    .map((block) => stripUndefined(block));
}
