"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { AuthDivider } from "@/components/auth/auth-divider";
import { FormField } from "@/components/auth/form-field";
import { GoogleButton } from "@/components/auth/google-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { authClient } from "@/lib/auth-client";
import { toast } from "@/lib/toast";
import { signupSchema, type SignupInput } from "@/lib/validations/auth";

export function SignupForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
  });

  async function onSubmit(values: SignupInput) {
    setFormError(null);

    const checkResponse = await fetch("/api/auth/check-signup-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: values.email }),
    });

    if (checkResponse.ok) {
      const check = (await checkResponse.json()) as {
        available: boolean;
        reason?: "google" | "email";
        reactivate?: boolean;
      };

      if (check.reactivate) {
        const response = await fetch("/api/auth/reactivate-account", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: values.name,
            email: values.email,
            password: values.password,
          }),
        });

        if (!response.ok) {
          const data = (await response.json().catch(() => ({}))) as { error?: string };
          setFormError(data.error ?? "Unable to restore your account.");
          return;
        }

        router.push("/dashboard");
        router.refresh();
        return;
      }

      if (!check.available) {
        if (check.reason === "google") {
          toast.error(
            "This email is already registered using Google. Sign in with Google instead.",
          );
        } else {
          toast.error("This email is already registered. Sign in instead.");
        }
        return;
      }
    }

    const result = await authClient.signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
      callbackURL: "/dashboard",
    });

    if (result.error) {
      setFormError(result.error.message ?? "Unable to create your account.");
      return;
    }

    router.push(`/verify-email?email=${encodeURIComponent(values.email)}`);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <GoogleButton label="Sign up with Google" />

      <AuthDivider />

      <FormField label="Full name" error={errors.name?.message}>
        <Input
          type="text"
          autoComplete="name"
          placeholder="Alex Rivera"
          {...register("name")}
        />
      </FormField>

      <FormField label="Email" error={errors.email?.message}>
        <Input
          type="email"
          autoComplete="email"
          placeholder="you@studio.com"
          {...register("email")}
        />
      </FormField>

      <FormField label="Password" error={errors.password?.message}>
        <PasswordInput
          autoComplete="new-password"
          placeholder="At least 8 characters"
          showStrength
          {...register("password")}
        />
      </FormField>

      <FormField label="Confirm password" error={errors.confirmPassword?.message}>
        <PasswordInput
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
        {isSubmitting ? "Creating account..." : "Create account"}
      </Button>
    </form>
  );
}
