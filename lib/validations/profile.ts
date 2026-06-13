import { z } from "zod";
import { isValidPublicUrl, normalizeUrl } from "@/lib/links/url";
import {
  isValidProfessionId,
  OTHER_PROFESSION_ID,
} from "@/lib/professions";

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

function refineProfessionFields<
  T extends { profession?: string; professionOther?: string | null },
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

export const createProfileSchema = z
  .object({
    username: usernameSchema,
    displayName: z
      .string()
      .trim()
      .min(2, "Name is too short")
      .max(50, "Name is too long"),
    bio: z.string().trim().max(180, "Bio must be 180 characters or fewer").optional(),
    profession: professionIdSchema,
    professionOther: optionalProfessionOtherSchema,
    skinId: z.string().trim().min(1).optional(),
    published: z.boolean().optional(),
  })
  .superRefine(refineProfessionFields)
  .transform((data) => ({
    ...data,
    professionOther:
      data.profession === OTHER_PROFESSION_ID
        ? data.professionOther?.trim() ?? null
        : null,
  }));

/** Quick create from dashboard — username only; server fills other fields. */
export const createAdditionalProfileSchema = z.object({
  username: usernameSchema,
  published: z.boolean().optional(),
});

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
  bio: z.string().trim().max(180, "Bio must be 180 characters or fewer").optional(),
  profession: professionIdSchema.optional(),
  professionOther: optionalProfessionOtherSchema,
  skinId: z.string().trim().min(1).optional(),
  published: z.boolean().optional(),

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
    return {
      ...data,
      professionOther:
        data.profession === OTHER_PROFESSION_ID
          ? data.professionOther ?? null
          : null,
    };
  });

export type CreateProfileInput = z.infer<typeof createProfileSchema>;
export type CreateAdditionalProfileInput = z.infer<
  typeof createAdditionalProfileSchema
>;
export type UpdateProfileInput = z.input<typeof updateProfileSchema>;
export type ResolvedUpdateProfile = z.infer<typeof updateProfileSchema>;
