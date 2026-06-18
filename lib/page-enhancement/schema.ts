import { z } from "zod";

import { MAX_BLOCKS } from "@/lib/blocks/registry";
import { createBlockSchema } from "@/lib/validations/blocks";

import { AI_ENHANCE_BLOCK_TYPES } from "./types";

export const pageEnhanceRequestSchema = z.object({
  profileId: z.string().min(1),
  instructions: z.string().trim().max(800).optional(),
});

const aiBlockDraftSchema = z.object({
  type: z.enum(AI_ENHANCE_BLOCK_TYPES),
  config: z.unknown(),
  enabled: z.boolean().optional(),
});

export const pageEnhancementAiResponseSchema = z.object({
  bio: z
    .string()
    .trim()
    .max(180)
    .nullish()
    .transform((value) => value ?? null),
  blocks: z.array(aiBlockDraftSchema).min(1).max(MAX_BLOCKS),
});

const aiBlockApplySchema = z.object({
  type: z.enum(AI_ENHANCE_BLOCK_TYPES),
  config: z.unknown(),
  enabled: z.boolean().optional(),
});

export const pageEnhanceApplySchema = z.object({
  profileId: z.string().min(1),
  bio: z.string().trim().max(180).nullable(),
  blocks: z.array(aiBlockApplySchema).min(1).max(MAX_BLOCKS),
});

function coerceBlockDraft(
  draft: z.infer<typeof aiBlockDraftSchema>,
): z.infer<typeof aiBlockDraftSchema> {
  if (
    draft.type === "link" &&
    typeof draft.config === "object" &&
    draft.config !== null
  ) {
    const config = draft.config as Record<string, unknown>;
    if (config.url && config.title) {
      return {
        ...draft,
        config: {
          platform: "custom",
          title: config.title,
          url: config.url,
        },
      };
    }
  }

  if (
    draft.type === "linkGroup" &&
    typeof draft.config === "object" &&
    draft.config !== null
  ) {
    const config = draft.config as Record<string, unknown>;
    if (Array.isArray(config.items)) {
      return {
        ...draft,
        config: {
          ...config,
          items: config.items.map((item) => {
            if (typeof item !== "object" || item === null) return item;
            const link = item as Record<string, unknown>;
            if (link.url && link.title) {
              return {
                platform: "custom",
                title: link.title,
                url: link.url,
              };
            }
            return item;
          }),
        },
      };
    }
  }

  return draft;
}

export function normalizeEnhancementBlocks(
  drafts: z.infer<typeof pageEnhancementAiResponseSchema>["blocks"],
) {
  const blocks = [];
  const errors: string[] = [];

  for (const [index, draft] of drafts.entries()) {
    const coerced = coerceBlockDraft(draft);
    const parsed = createBlockSchema.safeParse({
      type: coerced.type,
      config: coerced.config,
    });

    if (parsed.success) {
      blocks.push(parsed.data);
      continue;
    }

    errors.push(
      `Block ${index + 1} (${draft.type}): ${parsed.error.issues[0]?.message ?? "invalid"}`,
    );
  }

  if (blocks.length === 0) {
    throw new Error(
      errors[0] ??
        "AI returned no valid blocks. Try regenerating with clearer instructions.",
    );
  }

  return { blocks, errors };
}
