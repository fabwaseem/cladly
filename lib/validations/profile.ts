import { z } from "zod";
import { isValidPublicUrl, normalizeUrl } from "@/lib/links/url";
import { PROFILE_TYPES } from "@/lib/profile/types";
import {
  isValidProfessionId,
  OTHER_PROFESSION_ID,
} from "@/lib/professions";

export const RESERVED_USERNAMES = new Set([
  // Marketing & static pages
  "about",
  "blog",
  "cladly",
  "contact",
  "docs",
  "help",
  "home",
  "legal",
  "pricing",
  "privacy",
  "status",
  "support",
  "terms",
  // Auth & account
  "account",
  "account-banned",
  "account-restricted",
  "account-suspended",
  "forgot-password",
  "login",
  "logout",
  "onboarding",
  "reset-password",
  "signup",
  "verify-email",
  // App areas
  "admin",
  "analytics",
  "api",
  "app",
  "audience",
  "auth",
  "billing",
  "blocks",
  "checkout",
  "dashboard",
  "insight",
  "manifest",
  "opengraph",
  "pages",
  "portal",
  "profile",
  "profiles",
  "settings",
  "skins",
  "stats",
  "stripe",
  "subscribe",
  "subscriptions",
  "track",
  "users",
  "webhook",
  "webhooks",
  // Platform / abuse
  "mail",
  "moderation",
  "official",
  "og",
  "report",
  "robots",
  "root",
  "security",
  "sitemap",
  "staff",
  "system",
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

export const profileTypeSchema = z.enum(PROFILE_TYPES);

const professionIdSchema = z
  .string()
  .trim()
  .refine(isValidProfessionId, "Choose a profession from the list");

const professionOtherSchema = z
  .string()
  .trim()
  .max(50, "Profession must be 50 characters or fewer");

const optionalProfessionOtherSchema = z
  .union([professionOtherSchema, z.null()])
  .optional()
  .transform((value) => {
    if (value === undefined) return undefined;
    if (value === null) return null;
    const trimmed = value.trim();
    return trimmed || null;
  });

const optionalProfessionSchema = z
  .union([professionIdSchema, z.literal(""), z.null()])
  .optional()
  .transform((value) => {
    if (value === undefined) return undefined;
    if (value === null || value === "") return null;
    return value;
  });

function refineProfessionFields<
  T extends { profession?: string | null; professionOther?: string | null },
>(data: T, ctx: z.RefinementCtx) {
  if (!data.profession) return;

  if (data.profession === OTHER_PROFESSION_ID) {
    const other = data.professionOther?.trim();
    if (!other || other.length < 2) {
      ctx.addIssue({
        code: "custom",
        message: "Tell us your profession",
        path: ["professionOther"],
      });
    }
  }
}

function normalizeProfessionFields<
  T extends { profession?: string | null; professionOther?: string | null },
>(data: T) {
  if (data.profession === undefined) return data;
  if (!data.profession) {
    return { ...data, profession: null, professionOther: null };
  }

  return {
    ...data,
    professionOther:
      data.profession === OTHER_PROFESSION_ID
        ? data.professionOther?.trim() ?? null
        : null,
  };
}

export const createProfileSchema = z
  .object({
    username: usernameSchema,
    displayName: z
      .string()
      .trim()
      .min(2, "Name is too short")
      .max(50, "Name is too long"),
    profileType: profileTypeSchema.default("personal"),
    bio: z.string().trim().max(180, "Bio must be 180 characters or fewer").optional(),
    profession: optionalProfessionSchema,
    professionOther: optionalProfessionOtherSchema,
    skinId: z.string().trim().min(1).optional(),
    published: z.boolean().optional(),
  })
  .superRefine(refineProfessionFields)
  .transform((data) =>
    normalizeProfessionFields({
      ...data,
      profession: data.profession ?? null,
    }),
  );

export function defaultDisplayNameFromUsername(username: string): string {
  const name = username
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
  return name.length >= 2 ? name : username;
}

const optionalSeoUrlSchema = z
  .union([z.string(), z.null()])
  .optional()
  .transform((value) => {
    if (value === undefined || value === null) return undefined;
    const trimmed = value.trim();
    if (!trimmed) return null;
    return normalizeUrl(trimmed);
  })
  .refine(
    (value) => value === undefined || value === null || isValidPublicUrl(value),
    "Enter a valid URL with a real domain",
  );

const optionalNullableText = (max: number, label: string) =>
  z
    .union([z.string(), z.null()])
    .optional()
    .transform((value) => {
      if (value === undefined) return undefined;
      if (value === null) return null;
      const trimmed = value.trim();
      return trimmed || null;
    })
    .refine(
      (value) => value === undefined || value === null || value.length <= max,
      `${label} must be ${max} characters or fewer`,
    );

export const updateProfileSchema = z.object({
  username: usernameSchema.optional(),
  displayName: z
    .string()
    .trim()
    .min(2, "Name is too short")
    .max(50, "Name is too long")
    .optional(),
  profileType: profileTypeSchema.optional(),
  bio: z.string().trim().max(180, "Bio must be 180 characters or fewer").optional(),
  avatarUrl: optionalSeoUrlSchema,
  profession: optionalProfessionSchema,
  professionOther: optionalProfessionOtherSchema,
  skinId: z.string().trim().min(1).optional(),
  published: z.boolean().optional(),
  replacePublished: z.boolean().optional(),

  // Search / meta
  seoTitle: optionalNullableText(70, "SEO title"),
  seoDescription: optionalNullableText(320, "Meta description"),
  seoKeywords: optionalNullableText(500, "Keywords"),
  seoCanonicalUrl: optionalSeoUrlSchema,
  seoRobotsNoIndex: z.boolean().optional(),
  seoRobotsNoFollow: z.boolean().optional(),

  // Open Graph
  ogTitle: optionalNullableText(95, "OG title"),
  ogDescription: optionalNullableText(300, "OG description"),
  ogImageUrl: optionalSeoUrlSchema,
  ogType: z
    .enum(["website", "profile", "article"])
    .nullable()
    .optional(),
  ogLocale: optionalNullableText(16, "OG locale"),

  // Twitter / X
  twitterCard: z
    .enum(["summary", "summary_large_image"])
    .nullable()
    .optional(),
  twitterTitle: optionalNullableText(70, "Twitter title"),
  twitterDescription: optionalNullableText(200, "Twitter description"),
  twitterImageUrl: optionalSeoUrlSchema,
  twitterSite: z
    .union([z.string(), z.null()])
    .optional()
    .transform((value) => {
      if (value === undefined) return undefined;
      if (value === null) return null;
      const trimmed = value.trim().replace(/^@/, "");
      return trimmed ? `@${trimmed}` : null;
    })
    .refine(
      (value) =>
        value === undefined ||
        value === null ||
        /^@[A-Za-z0-9_]{1,15}$/.test(value),
      "Use a valid @handle (max 15 characters)",
    ),

  // Browser
  faviconUrl: optionalSeoUrlSchema,
  themeColor: z
    .union([z.string(), z.null()])
    .optional()
    .transform((value) => {
      if (value === undefined) return undefined;
      if (value === null) return null;
      const trimmed = value.trim();
      return trimmed || null;
    })
    .refine(
      (value) =>
        value === undefined || value === null || /^#[0-9a-fA-F]{6}$/.test(value),
      "Use a hex color like #5B4FE8",
    ),

  hideBranding: z.boolean().optional(),
})
  .superRefine(refineProfessionFields)
  .transform((data) => {
    if (data.profession === undefined) return data;
    return normalizeProfessionFields(data);
  });

export type CreateProfileInput = z.infer<typeof createProfileSchema>;
export type UpdateProfileInput = z.input<typeof updateProfileSchema>;
export type ResolvedUpdateProfile = z.infer<typeof updateProfileSchema>;
