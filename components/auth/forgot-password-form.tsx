"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { FormField } from "@/components/auth/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from "@/lib/validations/auth";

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
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <FormField label="Email" error={errors.email?.message}>
        <Input
          type="email"
          autoComplete="email"
          placeholder="you@studio.com"
          {...register("email")}
        />
      </FormField>

      {sent ? (
        <p className="rounded-clad-md border border-clad-success/20 bg-clad-success/5 px-4 py-3 text-sm text-clad-success">
          If an account exists for that email, a reset code has been sent.
        </p>
      ) : null}

      {formError ? (
        <p className="rounded-clad-md border border-clad-error/20 bg-clad-error/5 px-4 py-3 text-sm text-clad-error">
          {formError}
        </p>
      ) : null}

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        Send reset code
      </Button>
    </form>
  );
}
