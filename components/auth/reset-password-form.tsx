"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { FormField } from "@/components/auth/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import {
  resetPasswordSchema,
  type ResetPasswordInput,
} from "@/lib/validations/auth";

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [formError, setFormError] = useState<string | null>(null);
  const [isResending, setIsResending] = useState(false);

  const defaultEmail = searchParams.get("email") ?? "";

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      email: defaultEmail,
      otp: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: ResetPasswordInput) {
    setFormError(null);

    const result = await authClient.emailOtp.resetPassword({
      email: values.email,
      otp: values.otp,
      password: values.password,
    });

    if (result.error) {
      setFormError(result.error.message ?? "Unable to reset password.");
      return;
    }

    router.push("/login?reset=success");
  }

  async function handleResend() {
    const email = getValues("email");
    if (!email) {
      setFormError("Enter your email before requesting a new code.");
      return;
    }

    setIsResending(true);
    setFormError(null);

    const result = await authClient.emailOtp.requestPasswordReset({ email });

    setIsResending(false);

    if (result.error) {
      setFormError(result.error.message ?? "Unable to resend code.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <FormField label="Email" error={errors.email?.message}>
        <Input
          type="email"
          autoComplete="email"
          placeholder="you@studio.com"
          {...register("email")}
        />
      </FormField>

      <FormField label="Reset code" error={errors.otp?.message}>
        <Input
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="6-digit code"
          maxLength={6}
          className="text-center font-mono text-lg tracking-[0.35em]"
          {...register("otp")}
        />
      </FormField>

      <FormField label="New password" error={errors.password?.message}>
        <Input
          type="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          {...register("password")}
        />
      </FormField>

      <FormField label="Confirm new password" error={errors.confirmPassword?.message}>
        <Input
          type="password"
          autoComplete="new-password"
          placeholder="Repeat your password"
          {...register("confirmPassword")}
        />
      </FormField>

      {formError ? (
        <p className="rounded-clad-md border border-clad-error/20 bg-clad-error/5 px-4 py-3 text-sm text-clad-error">
          {formError}
        </p>
      ) : null}

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Updating password..." : "Reset password"}
      </Button>

      <Button
        type="button"
        variant="ghost"
        className="w-full"
        disabled={isResending}
        onClick={handleResend}
      >
        {isResending ? "Sending..." : "Resend reset code"}
      </Button>
    </form>
  );
}
