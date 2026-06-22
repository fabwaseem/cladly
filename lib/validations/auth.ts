import { z } from "zod";

import { usernameSchema } from "@/lib/validations/profile";

export const loginEmailSchema = z.object({
  email: z.email("Enter a valid email address"),
});

export const signupEmailSchema = z.object({
  email: z.email("Enter a valid email address"),
});

export const signupUsernameSchema = z.object({
  username: usernameSchema,
});

export const emailOtpSchema = z.object({
  email: z.email("Enter a valid email address"),
  otp: z
    .string()
    .length(6, "Enter the 6-digit code")
    .regex(/^\d+$/, "Code must contain only numbers"),
});

export const verifyEmailSchema = emailOtpSchema;

export type LoginEmailInput = z.infer<typeof loginEmailSchema>;
export type SignupEmailInput = z.infer<typeof signupEmailSchema>;
export type SignupUsernameInput = z.infer<typeof signupUsernameSchema>;
export type EmailOtpInput = z.infer<typeof emailOtpSchema>;
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;
