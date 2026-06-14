"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { AuthDivider } from "@/components/auth/auth-divider";
import { FormField } from "@/components/auth/form-field";
import { GoogleButton } from "@/components/auth/google-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { authClient } from "@/lib/auth-client";
import { restrictionRedirectPath } from "@/lib/auth/restriction-messages";
import { safeCallbackUrl } from "@/lib/safe-redirect";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = safeCallbackUrl(searchParams.get("callbackUrl"));
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(values: LoginInput) {
    setFormError(null);

    const result = await authClient.signIn.email({
      email: values.email,
      password: values.password,
      callbackURL: callbackUrl,
    });

    if (result.error) {
      const message = result.error.message?.toLowerCase() ?? "";
      const code = (result.error as { code?: string }).code;

      if (
        code === "SUSPENDED_USER" ||
        code === "BANNED_USER" ||
        message.includes("banned") ||
        message.includes("restricted") ||
        message.includes("suspend")
      ) {
        router.push(
          restrictionRedirectPath(code, result.error.message, values.email),
        );
        return;
      }

      if (message.includes("verify")) {
        router.push(`/verify-email?email=${encodeURIComponent(values.email)}`);
        return;
      }

      setFormError(
        result.error.message ??
          "Unable to sign in. If you originally used Google, sign in with Google or use Forgot password to set a password.",
      );
      return;
    }

    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <GoogleButton label="Sign in with Google" callbackURL={callbackUrl} />

      <AuthDivider />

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
          autoComplete="current-password"
          placeholder="••••••••"
          {...register("password")}
        />
      </FormField>

      <div className="flex justify-end">
        <Link
          href="/forgot-password"
          className="text-sm font-medium text-clad-accent hover:underline"
        >
          Forgot password?
        </Link>
      </div>

      {formError ? (
        <p className="rounded-clad-md border border-clad-error/20 bg-clad-error/5 px-4 py-3 text-sm text-clad-error">
          {formError}
        </p>
      ) : null}

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Signing in..." : "Sign in"}
      </Button>
    </form>
  );
}
