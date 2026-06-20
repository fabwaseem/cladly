import { z } from "zod";

export const blogGenerationExistingPostSchema = z.object({
  title: z.string().trim().min(1).max(200),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(160),
  content: z.string().min(1),
  categoryName: z.string().trim().max(80).optional(),
  tagNames: z.array(z.string().trim().max(80)).optional(),
  author: z.string().trim().max(120).optional(),
  featured: z.boolean().optional(),
});

export const blogGenerationRequestSchema = z
  .object({
    topic: z.string().trim().min(3).max(500).optional(),
    instructions: z.string().trim().max(30000).optional(),
    existingPost: blogGenerationExistingPostSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.existingPost && !data.topic?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Topic is required for new posts",
        path: ["topic"],
      });
    }

    if (
      data.existingPost &&
      (!data.instructions?.trim() || data.instructions.trim().length < 3)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Custom instructions are required when revising a post",
        path: ["instructions"],
      });
    }
  });

export const blogGenerationAiResponseSchema = z.object({
  title: z.string().trim().min(1).max(200),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().min(1).max(160),
  content: z.string().trim().min(200),
  categoryName: z.string().trim().min(1).max(80),
  tagNames: z.array(z.string().trim().min(1).max(80)).min(1).max(8),
  author: z.string().trim().min(1).max(120).optional(),
  featured: z.boolean().optional(),
  readingTime: z.number().int().positive().nullable().optional(),
});

export type BlogGenerationExistingPostInput = z.infer<
  typeof blogGenerationExistingPostSchema
>;

export const blogTopicSuggestionRequestSchema = z.object({
  topic: z.string().trim().max(500).optional(),
  instructions: z.string().trim().max(3000).optional(),
  existingPost: blogGenerationExistingPostSchema.optional(),
});

export const blogTopicSuggestionResponseSchema = z.object({
  topic: z.string().trim().min(3).max(500),
  instructions: z.string().trim().min(10).max(3000),
});
