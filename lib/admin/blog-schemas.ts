import { z } from "zod";

export const blogPostStatusSchema = z.enum(["draft", "published"]);

export const blogPostWriteSchema = z.object({
  title: z.string().trim().min(1).max(200),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be URL-safe"),
  description: z.string().trim().min(1).max(160),
  content: z.string().min(1),
  categoryId: z.string().min(1),
  tagIds: z.array(z.string().min(1)),
  author: z.string().trim().min(1).max(120),
  featured: z.boolean(),
  status: blogPostStatusSchema,
  publishedAt: z.string().datetime().nullable().optional(),
  readingTime: z.number().int().positive().nullable().optional(),
  ogImage: z.preprocess(
    (value) => (value === "" ? null : value),
    z.string().url().nullable().optional(),
  ),
});

export const blogCategoryCreateSchema = z.object({
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(200).nullable().optional(),
});

export const blogTagCreateSchema = z.object({
  name: z.string().trim().min(1).max(80),
});
