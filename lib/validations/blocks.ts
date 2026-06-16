import { z } from "zod";

import type { BlockType } from "@/lib/blocks/types";
import {
  getPlatform,
  PLATFORM_IDS,
  type PlatformId,
} from "@/lib/links/platforms";
import { isValidPublicUrl, normalizeUrl } from "@/lib/links/url";

/* ── Shared field schemas ── */

const urlSchema = z
  .string()
  .trim()
  .min(1, "URL is required")
  .max(500, "URL is too long")
  .transform(normalizeUrl)
  .refine(
    isValidPublicUrl,
    "Enter a valid URL with a real domain (e.g. yoursite.com)",
  );

const optionalUrlSchema = z
  .string()
  .trim()
  .max(500, "URL is too long")
  .optional()
  .transform((value) => (value ? normalizeUrl(value) : undefined))
  .refine(
    (value) => value === undefined || isValidPublicUrl(value),
    "Enter a valid URL with a real domain",
  );

const optionalText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} must be ${max} characters or fewer`)
    .optional()
    .transform((value) => value || undefined);

const requiredText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} must be ${max} characters or fewer`);

function urlHostMatches(url: string, hosts: string[]): boolean {
  try {
    const hostname = new URL(url).hostname.toLowerCase().replace(/^www\./, "");
    return hosts.some(
      (host) => hostname === host || hostname.endsWith(`.${host}`),
    );
  } catch {
    return false;
  }
}

/* ── Link config (platform preset or custom, same UX as v1 links) ── */

const presetPlatformSchema = z.enum(
  PLATFORM_IDS.filter((id) => id !== "custom") as [
    Exclude<PlatformId, "custom">,
    ...Exclude<PlatformId, "custom">[],
  ],
);

const presetUsernameSchema = z
  .string()
  .trim()
  .min(1, "Username is required")
  .max(100, "Username is too long");

const actionAppearanceSchema = z
  .enum(["default", "ghost", "underline"])
  .optional();

export const linkConfigSchema = z.discriminatedUnion("platform", [
  z
    .object({
      platform: z.literal("custom"),
      title: requiredText(80, "Title"),
      url: urlSchema,
      appearance: actionAppearanceSchema,
    })
    .transform((data) => ({
      platform: "custom" as const,
      title: data.title,
      url: data.url,
      appearance: data.appearance,
    })),
  z
    .object({
      platform: presetPlatformSchema,
      username: presetUsernameSchema,
      appearance: actionAppearanceSchema,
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
        platform: data.platform as string,
        title: preset.name,
        url: preset.buildUrl(data.username),
        appearance: data.appearance,
      };
    }),
]);

/* ── Per-type config schemas ── */

export const buttonConfigSchema = z
  .object({
    label: requiredText(60, "Label"),
    url: urlSchema,
    variant: z.enum(["fill", "outline", "soft"]),
    size: z.enum(["md", "lg"]),
    appearance: actionAppearanceSchema,
  })
  .transform(({ appearance: _appearance, ...data }) => data);

const storedLinkItemSchema = z.object({
  platform: z.string().trim().min(1),
  title: requiredText(80, "Title"),
  url: urlSchema,
  appearance: actionAppearanceSchema,
});

export const linkGroupConfigSchema = z.object({
  title: optionalText(80, "Title"),
  description: optionalText(200, "Description"),
  appearance: actionAppearanceSchema,
  items: z
    .array(storedLinkItemSchema)
    .min(1, "Add at least one link")
    .max(12, "Maximum 12 links"),
});

export const buttonGroupConfigSchema = z
  .object({
    title: optionalText(80, "Title"),
    variant: z.enum(["fill", "outline", "soft"]),
    size: z.enum(["md", "lg"]),
    layout: z.enum(["stack", "grid"]),
    appearance: actionAppearanceSchema,
    items: z
      .array(
        z.object({
          label: requiredText(60, "Label"),
          url: urlSchema,
        }),
      )
      .min(1, "Add at least one button")
      .max(8, "Maximum 8 buttons"),
  })
  .transform(({ appearance: _appearance, ...data }) => data);

export const textConfigSchema = z.object({
  content: requiredText(500, "Text"),
  style: z.enum(["heading", "subheading", "paragraph"]),
  align: z.enum(["left", "center", "right"]),
});

export const imageConfigSchema = z
  .object({
    url: urlSchema,
    alt: z.string().trim().max(160, "Alt text is too long").default(""),
    caption: optionalText(120, "Caption"),
    linkUrl: optionalUrlSchema,
    radius: z.enum(["none", "md", "xl"]).optional(),
  })
  .transform(({ radius: _radius, ...data }) => data);

export const dividerConfigSchema = z.object({
  style: z.enum(["line", "dots", "space"]),
  spacing: z.enum(["sm", "md", "lg"]),
});

export const galleryConfigSchema = z.object({
  title: optionalText(80, "Title"),
  columns: z.union([z.literal(2), z.literal(3)]),
  items: z
    .array(
      z.object({
        imageUrl: urlSchema,
        title: optionalText(80, "Title"),
        linkUrl: optionalUrlSchema,
      }),
    )
    .min(1, "Add at least one image")
    .max(12, "Maximum 12 images"),
});

export const videoConfigSchema = z.object({
  url: urlSchema.refine(
    (url) => urlHostMatches(url, ["youtube.com", "youtu.be", "vimeo.com"]),
    "Use a YouTube or Vimeo URL",
  ),
  title: optionalText(80, "Title"),
});

export const musicConfigSchema = z.object({
  url: urlSchema.refine(
    (url) =>
      urlHostMatches(url, [
        "open.spotify.com",
        "spotify.com",
        "soundcloud.com",
        "music.apple.com",
      ]),
    "Use a Spotify, SoundCloud, or Apple Music URL",
  ),
});

export const mapConfigSchema = z.object({
  address: requiredText(200, "Address"),
  label: optionalText(80, "Label"),
  zoom: z.number().int().min(3).max(20),
});

export const productConfigSchema = z.object({
  title: requiredText(80, "Title"),
  description: optionalText(200, "Description"),
  imageUrl: optionalUrlSchema,
  price: requiredText(20, "Price"),
  currency: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/, "Use a 3-letter currency code (e.g. USD)"),
  buyUrl: urlSchema,
  buttonLabel: optionalText(30, "Button label"),
  appearance: actionAppearanceSchema,
});

export const calendarConfigSchema = z.object({
  url: urlSchema,
  title: optionalText(80, "Title"),
  mode: z.enum(["embed", "link"]),
  appearance: actionAppearanceSchema,
});

export const socialConfigSchema = z.object({
  items: z
    .array(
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
              message: `${preset.name}: ${preset.usernameHint}`,
              path: ["username"],
            });
          }
        })
        .transform((data) => ({
          platform: data.platform as string,
          url: getPlatform(data.platform).buildUrl(data.username),
        })),
    )
    .min(1, "Add at least one profile")
    .max(12, "Maximum 12 profiles"),
});

export const faqConfigSchema = z.object({
  title: optionalText(80, "Title"),
  items: z
    .array(
      z.object({
        question: requiredText(160, "Question"),
        answer: requiredText(1000, "Answer"),
      }),
    )
    .min(1, "Add at least one question")
    .max(10, "Maximum 10 questions"),
});

export const countdownConfigSchema = z.object({
  title: requiredText(80, "Title"),
  targetDate: z
    .string()
    .trim()
    .min(1, "Pick a date")
    .refine((value) => !Number.isNaN(Date.parse(value)), "Pick a valid date"),
  showLabels: z.boolean(),
});

export const newsletterConfigSchema = z.object({
  title: requiredText(80, "Title"),
  description: optionalText(200, "Description"),
  buttonLabel: requiredText(40, "Button label"),
});

export const contactConfigSchema = z.object({
  title: requiredText(80, "Title"),
  description: optionalText(200, "Description"),
  collectName: z.boolean(),
  collectPhone: z.boolean(),
  buttonLabel: requiredText(40, "Button label"),
});

export const bannerConfigSchema = z.object({
  title: requiredText(80, "Title"),
  message: optionalText(200, "Message"),
  url: optionalUrlSchema,
  buttonLabel: optionalText(40, "Button label"),
  style: z.enum(["accent", "neutral", "dark"]),
});

export const quoteConfigSchema = z.object({
  quote: requiredText(500, "Quote"),
  author: optionalText(80, "Author"),
  role: optionalText(80, "Role"),
  align: z.enum(["left", "center"]),
});

export const statsConfigSchema = z.object({
  title: optionalText(80, "Title"),
  items: z
    .array(
      z.object({
        value: requiredText(20, "Value"),
        label: requiredText(40, "Label"),
      }),
    )
    .min(2, "Add at least two stats")
    .max(4, "Maximum 4 stats"),
});

export const downloadConfigSchema = z.object({
  title: requiredText(80, "Title"),
  description: optionalText(200, "Description"),
  fileUrl: urlSchema,
  buttonLabel: requiredText(40, "Button label"),
  appearance: actionAppearanceSchema,
});

/* ── Block CRUD schemas ── */

export const blockConfigSchemas: Record<BlockType, z.ZodType> = {
  link: linkConfigSchema,
  linkGroup: linkGroupConfigSchema,
  button: buttonConfigSchema,
  buttonGroup: buttonGroupConfigSchema,
  text: textConfigSchema,
  image: imageConfigSchema,
  divider: dividerConfigSchema,
  gallery: galleryConfigSchema,
  video: videoConfigSchema,
  music: musicConfigSchema,
  map: mapConfigSchema,
  product: productConfigSchema,
  calendar: calendarConfigSchema,
  social: socialConfigSchema,
  faq: faqConfigSchema,
  countdown: countdownConfigSchema,
  newsletter: newsletterConfigSchema,
  contact: contactConfigSchema,
  banner: bannerConfigSchema,
  quote: quoteConfigSchema,
  stats: statsConfigSchema,
  download: downloadConfigSchema,
};

export const createBlockSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("link"), config: linkConfigSchema }),
  z.object({ type: z.literal("linkGroup"), config: linkGroupConfigSchema }),
  z.object({ type: z.literal("button"), config: buttonConfigSchema }),
  z.object({ type: z.literal("buttonGroup"), config: buttonGroupConfigSchema }),
  z.object({ type: z.literal("text"), config: textConfigSchema }),
  z.object({ type: z.literal("image"), config: imageConfigSchema }),
  z.object({ type: z.literal("divider"), config: dividerConfigSchema }),
  z.object({ type: z.literal("gallery"), config: galleryConfigSchema }),
  z.object({ type: z.literal("video"), config: videoConfigSchema }),
  z.object({ type: z.literal("music"), config: musicConfigSchema }),
  z.object({ type: z.literal("map"), config: mapConfigSchema }),
  z.object({ type: z.literal("product"), config: productConfigSchema }),
  z.object({ type: z.literal("calendar"), config: calendarConfigSchema }),
  z.object({ type: z.literal("social"), config: socialConfigSchema }),
  z.object({ type: z.literal("faq"), config: faqConfigSchema }),
  z.object({ type: z.literal("countdown"), config: countdownConfigSchema }),
  z.object({ type: z.literal("newsletter"), config: newsletterConfigSchema }),
  z.object({ type: z.literal("contact"), config: contactConfigSchema }),
  z.object({ type: z.literal("banner"), config: bannerConfigSchema }),
  z.object({ type: z.literal("quote"), config: quoteConfigSchema }),
  z.object({ type: z.literal("stats"), config: statsConfigSchema }),
  z.object({ type: z.literal("download"), config: downloadConfigSchema }),
]);

export const updateBlockSchema = z.object({
  enabled: z.boolean().optional(),
  /** Full replacement config — validated against the block's type server-side. */
  config: z.unknown().optional(),
});

export const reorderBlocksSchema = z.object({
  ids: z.array(z.string().min(1)).min(1),
});

/* ── Public contact form submission ── */

export const contactSubmissionSchema = z.object({
  username: z.string().trim().min(1).max(64),
  blockId: z.string().trim().min(1).max(64),
  name: z.string().trim().max(100).optional(),
  email: z
    .string()
    .trim()
    .max(320)
    .optional()
    .transform((value) => value || undefined)
    .refine(
      (value) =>
        value === undefined || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
      "Enter a valid email",
    ),
  phone: z.string().trim().max(32).optional(),
  message: z
    .string()
    .trim()
    .min(1, "Message is required")
    .max(2000, "Message is too long"),
  /** Honeypot — bots fill this; humans never see it. */
  website: z.string().optional(),
});

export type CreateBlockInput = z.input<typeof createBlockSchema>;
export type ResolvedCreateBlock = z.output<typeof createBlockSchema>;
export type UpdateBlockInput = z.input<typeof updateBlockSchema>;
export type LinkConfigInput = z.input<typeof linkConfigSchema>;
export type ContactSubmissionInput = z.input<typeof contactSubmissionSchema>;
