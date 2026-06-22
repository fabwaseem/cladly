"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { AuthAlert } from "@/components/auth/auth-alert";
import { FormField } from "@/components/auth/form-field";
import { PillButton } from "@/components/landing/cinematic/ui/primitives";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { verifyEmailSchema, type VerifyEmailInput } from "@/lib/validations/auth";

const inputClassName = "cinema-auth-input";

export function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [formError, setFormError] = useState<string | null>(null);
  const [resent, setResent] = useState(false);

  const defaultEmail = searchParams.get("email") ?? "";

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<VerifyEmailInput>({
    resolver: zodResolver(verifyEmailSchema),
    defaultValues: {
      email: defaultEmail,
      otp: "",
    },
  });

  async function onSubmit(values: VerifyEmailInput) {
    setFormError(null);

    const result = await authClient.emailOtp.verifyEmail({
      email: values.email,
      otp: values.otp,
    });

    if (result.error) {
      setFormError(result.error.message ?? "Invalid or expired code.");
      return;
    }

    router.push("/onboarding");
    router.refresh();
  }

  function handleResend() {
    const email = getValues("email");
    if (!email) {
      setFormError("Enter your email before requesting a new code.");
      return;
    }

    setFormError(null);
    setResent(true);

    void authClient.emailOtp
      .sendVerificationOtp({
        email,
        type: "email-verification",
      })
      .then((result) => {
        if (result.error) {
          setResent(false);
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
          disabled
          {...register("email")}
        />
      </FormField>

      <FormField label="Verification code" error={errors.otp?.message}>
        <Input
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="6-digit code"
          maxLength={6}
          className={`${inputClassName} cinema-auth-input--otp`}
          {...register("otp")}
        />
      </FormField>

      {formError ? <AuthAlert variant="error">{formError}</AuthAlert> : null}

      {resent ? (
        <AuthAlert variant="success">A new verification code has been sent.</AuthAlert>
      ) : null}

      <PillButton type="submit" variant="dark" arrow="right" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Verifying..." : "Verify email"}
      </PillButton>

      <button type="button" className="cinema-auth-secondary-btn" onClick={handleResend}>
        Resend code
      </button>
    </form>
  );
}
