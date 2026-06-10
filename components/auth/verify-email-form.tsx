"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { FormField } from "@/components/auth/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { verifyEmailSchema, type VerifyEmailInput } from "@/lib/validations/auth";

export function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [formError, setFormError] = useState<string | null>(null);
  const [resent, setResent] = useState(false);
  const [isResending, setIsResending] = useState(false);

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

    router.push("/dashboard");
    router.refresh();
  }

  async function handleResend() {
    const email = getValues("email");
    if (!email) {
      setFormError("Enter your email before requesting a new code.");
      return;
    }

    setIsResending(true);
    setFormError(null);

    const result = await authClient.emailOtp.sendVerificationOtp({
      email,
      type: "email-verification",
    });

    setIsResending(false);

    if (result.error) {
      setFormError(result.error.message ?? "Unable to resend code.");
      return;
    }

    setResent(true);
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

      <FormField label="Verification code" error={errors.otp?.message}>
        <Input
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="6-digit code"
          maxLength={6}
          className="text-center font-mono text-lg tracking-[0.35em]"
          {...register("otp")}
        />
      </FormField>

      {formError ? (
        <p className="rounded-clad-md border border-clad-error/20 bg-clad-error/5 px-4 py-3 text-sm text-clad-error">
          {formError}
        </p>
      ) : null}

      {resent ? (
        <p className="rounded-clad-md border border-clad-success/20 bg-clad-success/5 px-4 py-3 text-sm text-clad-success">
          A new verification code has been sent.
        </p>
      ) : null}

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Verifying..." : "Verify email"}
      </Button>

      <Button
        type="button"
        variant="ghost"
        className="w-full"
        disabled={isResending}
        onClick={handleResend}
      >
        {isResending ? "Sending..." : "Resend code"}
      </Button>
    </form>
  );
}
