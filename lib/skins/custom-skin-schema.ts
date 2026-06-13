import { z } from "zod";

import { SkinTokensPartialSchema } from "@/lib/skins/tokens-schema";

export const CustomSkinNameSchema = z
  .string()
  .trim()
  .min(1, "Name is required")
  .max(60, "Name must be 60 characters or fewer");

export const CreateCustomSkinSchema = z.object({
  profileId: z.string().min(1),
  baseSkinId: z.string().min(1),
  name: CustomSkinNameSchema.optional(),
  customization: SkinTokensPartialSchema,
  source: z.enum(["user", "ai_generated", "preset"]).optional(),
});

export const RenameCustomSkinSchema = z.object({
  profileId: z.string().min(1),
  customizationId: z.string().min(1),
  name: CustomSkinNameSchema,
});

export const UpdateCustomSkinSchema = z.object({
  profileId: z.string().min(1),
  customizationId: z.string().min(1),
  name: CustomSkinNameSchema.optional(),
  customization: SkinTokensPartialSchema.optional(),
  source: z.enum(["user", "ai_generated", "preset"]).optional(),
}).refine((data) => data.name !== undefined || data.customization !== undefined, {
  message: "Provide a name or customization update",
});
