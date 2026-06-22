"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { AuthAlert } from "@/components/auth/auth-alert";
import { FormField } from "@/components/auth/form-field";
import { PillButton } from "@/components/landing/cinematic/ui/primitives";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from "@/lib/validations/auth";

const inputClassName = "cinema-auth-input";

export function ForgotPasswordForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  function onSubmit(values: ForgotPasswordInput) {
    setFormError(null);
    setSent(true);
    router.push(`/reset-password?email=${encodeURIComponent(values.email)}`);

    void authClient.emailOtp
      .requestPasswordReset({
        email: values.email,
      })
      .then((result) => {
        if (result.error) {
          setSent(false);
          setFormError(result.error.message ?? "Unable to send reset code.");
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

      {sent ? (
        <AuthAlert variant="success">
          If an account exists for that email, a reset code has been sent.
        </AuthAlert>
      ) : null}

      {formError ? <AuthAlert variant="error">{formError}</AuthAlert> : null}

      <PillButton type="submit" variant="dark" arrow="right" disabled={isSubmitting} className="w-full">
        Send reset code
      </PillButton>
    </form>
  );
}
