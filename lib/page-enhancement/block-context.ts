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
  enabled?: boolean;
  [key: string]: unknown;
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
        ...stripUndefined({
          enabled,
          content: truncate(block.config.content, 600),
          style: block.config.style,
          align: block.config.align,
        }),
        type,
      };
    case "link":
      return {
        ...stripUndefined({
          enabled,
          title: block.config.title || undefined,
          url: block.config.url || undefined,
          platform: block.config.platform,
        }),
        type,
      };
    case "linkGroup":
      return {
        ...stripUndefined({
          enabled,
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
        type,
      };
    case "button":
      return {
        ...stripUndefined({
          enabled,
          label: block.config.label || undefined,
          url: block.config.url || undefined,
          variant: block.config.variant,
          size: block.config.size,
        }),
        type,
      };
    case "buttonGroup":
      return {
        ...stripUndefined({
          enabled,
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
        type,
      };
    case "divider":
      return {
        ...stripUndefined({
          enabled,
          style: block.config.style,
          spacing: block.config.spacing,
        }),
        type,
      };
    case "banner":
      return {
        ...stripUndefined({
          enabled,
          title: block.config.title || undefined,
          message: truncate(block.config.message ?? "", 240) || undefined,
          url: block.config.url || undefined,
          buttonLabel: block.config.buttonLabel || undefined,
          style: block.config.style,
        }),
        type,
      };
    case "quote":
      return {
        ...stripUndefined({
          enabled,
          quote: truncate(block.config.quote, 320),
          author: block.config.author || undefined,
          role: block.config.role || undefined,
          align: block.config.align,
        }),
        type,
      };
    case "newsletter":
      return {
        ...stripUndefined({
          enabled,
          title: block.config.title || undefined,
          description: truncate(block.config.description ?? "", 200) || undefined,
          buttonLabel: block.config.buttonLabel || undefined,
        }),
        type,
      };
    case "contact":
      return {
        ...stripUndefined({
          enabled,
          title: block.config.title || undefined,
          description: truncate(block.config.description ?? "", 200) || undefined,
          collectName: block.config.collectName,
          collectPhone: block.config.collectPhone,
          buttonLabel: block.config.buttonLabel || undefined,
        }),
        type,
      };
    case "social":
      return {
        ...stripUndefined({
          enabled,
          items: block.config.items.map((item) =>
            stripUndefined({
              platform: item.platform,
              url: item.url || undefined,
            }),
          ),
        }),
        type,
      };
    case "faq":
      return {
        ...stripUndefined({
          enabled,
          title: block.config.title || undefined,
          items: block.config.items.map((item) => ({
            question: truncate(item.question, 200),
            answer: truncate(item.answer, 400),
          })),
        }),
        type,
      };
    case "stats":
      return {
        ...stripUndefined({
          enabled,
          title: block.config.title || undefined,
          items: block.config.items,
        }),
        type,
      };
    default:
      return null;
  }
}

export type NonEnhanceableBlockRef = {
  type: BlockType;
  title: string;
};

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
    });
  }

  return { blocks: enhanceable, nonEnhanceable };
}
