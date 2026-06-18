import type { BlockDto } from "@/lib/api/types";
import type { BlockType } from "@/lib/blocks/types";
import { blockDisplayTitle } from "@/lib/blocks/registry";

import { AI_ENHANCE_BLOCK_TYPES, type AiEnhanceBlockType } from "./types";

const ENHANCE_BLOCK_TYPES = new Set<BlockType>(AI_ENHANCE_BLOCK_TYPES);

function truncate(text: string, max: number): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  return trimmed.length <= max ? trimmed : `${trimmed.slice(0, max)}…`;
}

function stripUndefined<T extends Record<string, unknown>>(value: T): T {
  return Object.fromEntries(
    Object.entries(value).filter(([, v]) => v !== undefined && v !== ""),
  ) as T;
}

export type EnhanceBlockSnippet = {
  type: AiEnhanceBlockType;
  config: Record<string, unknown>;
  enabled?: boolean;
};

export function serializeBlockForEnhancement(
  block: BlockDto,
): EnhanceBlockSnippet | null {
  if (!ENHANCE_BLOCK_TYPES.has(block.type)) {
    return null;
  }

  const enabled = block.enabled ? undefined : false;
  const type = block.type as AiEnhanceBlockType;

  switch (block.type) {
    case "text":
      return {
        type,
        enabled,
        config: stripUndefined({
          content: truncate(block.config.content, 600),
          style: block.config.style,
          align: block.config.align,
        }),
      };
    case "link":
      return {
        type,
        enabled,
        config: stripUndefined({
          title: block.config.title || undefined,
          url: block.config.url || undefined,
          platform: block.config.platform,
        }),
      };
    case "linkGroup":
      return {
        type,
        enabled,
        config: stripUndefined({
          title: block.config.title || undefined,
          description: truncate(block.config.description ?? "", 240) || undefined,
          items: block.config.items.map((item) =>
            stripUndefined({
              title: item.title || undefined,
              url: item.url || undefined,
              platform: item.platform,
            }),
          ),
        }),
      };
    case "button":
      return {
        type,
        enabled,
        config: stripUndefined({
          label: block.config.label || undefined,
          url: block.config.url || undefined,
          variant: block.config.variant,
          size: block.config.size,
        }),
      };
    case "buttonGroup":
      return {
        type,
        enabled,
        config: stripUndefined({
          title: block.config.title || undefined,
          variant: block.config.variant,
          size: block.config.size,
          layout: block.config.layout,
          items: block.config.items.map((item) =>
            stripUndefined({
              label: item.label || undefined,
              url: item.url || undefined,
            }),
          ),
        }),
      };
    case "divider":
      return {
        type,
        enabled,
        config: stripUndefined({
          style: block.config.style,
          spacing: block.config.spacing,
        }),
      };
    case "banner":
      return {
        type,
        enabled,
        config: stripUndefined({
          title: block.config.title || undefined,
          message: truncate(block.config.message ?? "", 240) || undefined,
          url: block.config.url || undefined,
          buttonLabel: block.config.buttonLabel || undefined,
          style: block.config.style,
        }),
      };
    case "quote":
      return {
        type,
        enabled,
        config: stripUndefined({
          quote: truncate(block.config.quote, 320),
          author: block.config.author || undefined,
          role: block.config.role || undefined,
          align: block.config.align,
        }),
      };
    case "newsletter":
      return {
        type,
        enabled,
        config: stripUndefined({
          title: block.config.title || undefined,
          description: truncate(block.config.description ?? "", 200) || undefined,
          buttonLabel: block.config.buttonLabel || undefined,
        }),
      };
    case "contact":
      return {
        type,
        enabled,
        config: stripUndefined({
          title: block.config.title || undefined,
          description: truncate(block.config.description ?? "", 200) || undefined,
          collectName: block.config.collectName,
          collectPhone: block.config.collectPhone,
          buttonLabel: block.config.buttonLabel || undefined,
        }),
      };
    case "social":
      return {
        type,
        enabled,
        config: stripUndefined({
          items: block.config.items.map((item) =>
            stripUndefined({
              platform: item.platform,
              url: item.url || undefined,
            }),
          ),
        }),
      };
    case "faq":
      return {
        type,
        enabled,
        config: stripUndefined({
          title: block.config.title || undefined,
          items: block.config.items.map((item) => ({
            question: truncate(item.question, 200),
            answer: truncate(item.answer, 400),
          })),
        }),
      };
    case "stats":
      return {
        type,
        enabled,
        config: stripUndefined({
          title: block.config.title || undefined,
          items: block.config.items,
        }),
      };
    default:
      return null;
  }
}

export type NonEnhanceableBlockRef = {
  type: BlockType;
  title: string;
  /** Compact context so AI can write around media/commerce blocks. */
  hint?: string;
};

function nonEnhanceableHint(block: BlockDto): string | undefined {
  switch (block.type) {
    case "image":
      return block.config.alt || block.config.caption || undefined;
    case "gallery":
      return `${block.config.items.length} image${block.config.items.length === 1 ? "" : "s"}`;
    case "video":
      return block.config.title || "YouTube/Vimeo embed";
    case "music":
      return "Spotify/SoundCloud/Apple Music embed";
    case "map":
      return block.config.label || block.config.address || undefined;
    case "product":
      return block.config.title
        ? `${block.config.title} — ${block.config.currency} ${block.config.price}`
        : undefined;
    case "embed":
      return block.config.title || "iframe embed";
    case "countdown":
      return block.config.title || block.config.targetDate || undefined;
    case "download":
      return block.config.title || block.config.description || undefined;
    default:
      return undefined;
  }
}

export function serializeBlocksForEnhancement(blocks: BlockDto[]): {
  blocks: EnhanceBlockSnippet[];
  nonEnhanceable: NonEnhanceableBlockRef[];
} {
  const enhanceable: EnhanceBlockSnippet[] = [];
  const nonEnhanceable: NonEnhanceableBlockRef[] = [];

  for (const block of blocks) {
    if (!block.enabled) continue;

    const snippet = serializeBlockForEnhancement(block);
    if (snippet) {
      enhanceable.push(snippet);
      continue;
    }

    nonEnhanceable.push({
      type: block.type,
      title: blockDisplayTitle(block),
      hint: nonEnhanceableHint(block),
    });
  }

  return { blocks: enhanceable, nonEnhanceable };
}
