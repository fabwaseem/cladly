import { z } from "zod";

export const RESERVED_USERNAMES = new Set([
  "admin",
  "api",
  "app",
  "about",
  "blog",
  "cladly",
  "contact",
  "dashboard",
  "docs",
  "forgot-password",
  "help",
  "home",
  "legal",
  "login",
  "logout",
  "mail",
  "onboarding",
  "pricing",
  "privacy",
  "reset-password",
  "root",
  "settings",
  "signup",
  "status",
  "support",
  "terms",
  "verify-email",
  "www",
]);

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Username must be at least 3 characters")
  .max(30, "Username must be at most 30 characters")
  .regex(
    /^[a-z0-9][a-z0-9-]*[a-z0-9]$/,
    "Use lowercase letters, numbers, and hyphens (no leading/trailing hyphen)",
  )
  .refine((value) => !RESERVED_USERNAMES.has(value), {
    message: "This username is reserved",
  });

const linkUrlSchema = z
  .string()
  .trim()
  .min(1, "URL is required")
  .max(500, "URL is too long")
  .transform((value) => (/^https?:\/\//i.test(value) ? value : `https://${value}`))
  .pipe(z.url("Enter a valid URL"));

export const createProfileSchema = z.object({
  username: usernameSchema,
  displayName: z.string().trim().min(2, "Name is too short").max(50, "Name is too long"),
  bio: z.string().trim().max(180, "Bio must be 180 characters or fewer").optional(),
});

export const updateProfileSchema = z.object({
  username: usernameSchema.optional(),
  displayName: z
    .string()
    .trim()
    .min(2, "Name is too short")
    .max(50, "Name is too long")
    .optional(),
  bio: z.string().trim().max(180, "Bio must be 180 characters or fewer").optional(),
  skinId: z.string().trim().min(1).optional(),
  accentColor: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Use a hex color like #5B4FE8")
    .nullable()
    .optional(),
  published: z.boolean().optional(),
});

export const createLinkSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(80, "Title is too long"),
  url: linkUrlSchema,
});

export const updateLinkSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(80, "Title is too long")
    .optional(),
  url: linkUrlSchema.optional(),
  enabled: z.boolean().optional(),
});

export const reorderLinksSchema = z.object({
  ids: z.array(z.string().min(1)).min(1),
});

export type CreateProfileInput = z.infer<typeof createProfileSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type CreateLinkInput = z.input<typeof createLinkSchema>;
export type UpdateLinkInput = z.input<typeof updateLinkSchema>;
