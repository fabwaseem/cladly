"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { AuthAlert } from "@/components/auth/auth-alert";
import { FormField } from "@/components/auth/form-field";
import { PillButton } from "@/components/landing/cinematic/ui/primitives";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { authClient } from "@/lib/auth-client";
import {
  resetPasswordSchema,
  type ResetPasswordInput,
} from "@/lib/validations/auth";

const inputClassName = "cinema-auth-input";

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [formError, setFormError] = useState<string | null>(null);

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

  function handleResend() {
    const email = getValues("email");
    if (!email) {
      setFormError("Enter your email before requesting a new code.");
      return;
    }

    setFormError(null);

    void authClient.emailOtp.requestPasswordReset({ email }).then((result) => {
      if (result.error) {
        setFormError(result.error.message ?? "Unable to resend code.");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="cinema-auth-form">
      <FormField label="Email" error={errors.email?.message}>
        <Input
          type="email"
          autoComplete="email"
          placeholder="you@studio.com"
          className={inputClassName}
          {...register("email")}
        />
      </FormField>

      <FormField label="Reset code" error={errors.otp?.message}>
        <Input
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="6-digit code"
          maxLength={6}
          className={`${inputClassName} cinema-auth-input--otp`}
          {...register("otp")}
        />
      </FormField>

      <FormField label="New password" error={errors.password?.message}>
        <PasswordInput
          autoComplete="new-password"
          placeholder="At least 8 characters"
          showStrength
          className={inputClassName}
          {...register("password")}
        />
      </FormField>

      <FormField label="Confirm new password" error={errors.confirmPassword?.message}>
        <PasswordInput
          autoComplete="new-password"
          placeholder="Repeat your password"
          className={inputClassName}
          {...register("confirmPassword")}
        />
      </FormField>

      {formError ? <AuthAlert variant="error">{formError}</AuthAlert> : null}

      <PillButton type="submit" variant="dark" arrow="right" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Updating password..." : "Reset password"}
      </PillButton>

      <button type="button" className="cinema-auth-secondary-btn" onClick={handleResend}>
        Resend reset code
      </button>
    </form>
  );
}
