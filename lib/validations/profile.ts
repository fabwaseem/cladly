import { z } from "zod";

import {
  getPlatform,
  isPresetPlatform,
  PLATFORM_IDS,
  type PlatformId,
} from "@/lib/links/platforms";
import { isValidPublicUrl, normalizeUrl } from "@/lib/links/url";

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

const presetPlatformSchema = z.enum(
  PLATFORM_IDS.filter((id) => id !== "custom") as [
    Exclude<PlatformId, "custom">,
    ...Exclude<PlatformId, "custom">[],
  ],
);

export const strictLinkUrlSchema = z
  .string()
  .trim()
  .min(1, "URL is required")
  .max(500, "URL is too long")
  .transform(normalizeUrl)
  .refine(isValidPublicUrl, "Enter a valid URL with a real domain (e.g. yoursite.com)");

const presetUsernameSchema = z
  .string()
  .trim()
  .min(1, "Username is required")
  .max(100, "Username is too long");

export const createLinkSchema = z.discriminatedUnion("platform", [
  z
    .object({
      platform: z.literal("custom"),
      title: z.string().trim().min(1, "Title is required").max(80, "Title is too long"),
      url: strictLinkUrlSchema,
    })
    .transform((data) => ({
      platform: "custom" as const,
      title: data.title,
      url: data.url,
    })),
  z
    .object({
      platform: presetPlatformSchema,
      username: presetUsernameSchema,
    })
    .superRefine((data, ctx) => {
      const preset = getPlatform(data.platform);

      if (!preset.usernamePattern.test(data.username)) {
        ctx.addIssue({
          code: "custom",
          message: preset.usernameHint,
          path: ["username"],
        });
      }
    })
    .transform((data) => {
      const preset = getPlatform(data.platform);
      return {
        platform: data.platform,
        title: preset.name,
        url: preset.buildUrl(data.username),
      };
    }),
]);

export const updateLinkSchema = z
  .object({
    enabled: z.boolean().optional(),
    platform: z.enum(PLATFORM_IDS).optional(),
    title: z
      .string()
      .trim()
      .min(1, "Title is required")
      .max(80, "Title is too long")
      .optional(),
    url: strictLinkUrlSchema.optional(),
    username: presetUsernameSchema.optional(),
  })
  .superRefine((data, ctx) => {
    const platform = data.platform ?? "custom";

    if (isPresetPlatform(platform)) {
      if (data.username !== undefined) {
        const preset = getPlatform(platform);
        if (!preset.usernamePattern.test(data.username)) {
          ctx.addIssue({
            code: "custom",
            message: preset.usernameHint,
            path: ["username"],
          });
        }
      }
      return;
    }

    if (data.url !== undefined && !isValidPublicUrl(data.url)) {
      ctx.addIssue({
        code: "custom",
        message: "Enter a valid URL with a real domain (e.g. yoursite.com)",
        path: ["url"],
      });
    }
  })
  .transform((data) => {
    const platform = data.platform ?? "custom";
    const result: {
      enabled?: boolean;
      platform?: PlatformId;
      title?: string;
      url?: string;
    } = {};

    if (data.enabled !== undefined) {
      result.enabled = data.enabled;
    }

    if (isPresetPlatform(platform)) {
      if (data.username !== undefined) {
        const preset = getPlatform(platform);
        result.platform = platform;
        result.title = preset.name;
        result.url = preset.buildUrl(data.username);
      }
      return result;
    }

    if (data.title !== undefined) {
      result.title = data.title;
    }

    if (data.url !== undefined) {
      result.url = normalizeUrl(data.url);
      result.platform = "custom";
    }

    return result;
  });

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

export const reorderLinksSchema = z.object({
  ids: z.array(z.string().min(1)).min(1),
});

export type CreateProfileInput = z.infer<typeof createProfileSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type CreateLinkInput = z.input<typeof createLinkSchema>;
export type UpdateLinkInput = z.input<typeof updateLinkSchema>;

export type ResolvedCreateLink = z.output<typeof createLinkSchema>;
export type ResolvedUpdateLink = z.output<typeof updateLinkSchema>;
