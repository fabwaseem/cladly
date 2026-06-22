"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { AuthAlert } from "@/components/auth/auth-alert";
import { AuthDivider } from "@/components/auth/auth-divider";
import { FormField } from "@/components/auth/form-field";
import { GoogleButton } from "@/components/auth/google-button";
import { PillButton } from "@/components/landing/cinematic/ui/primitives";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { authClient } from "@/lib/auth-client";
import { restrictionRedirectPath } from "@/lib/auth/restriction-messages";
import { safeCallbackUrl } from "@/lib/safe-redirect";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";

const inputClassName = "cinema-auth-input";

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
    <form onSubmit={handleSubmit(onSubmit)} className="cinema-auth-form">
      <GoogleButton label="Sign in with Google" callbackURL={callbackUrl} />

      <AuthDivider />

      <FormField label="Email" error={errors.email?.message}>
        <Input
          type="email"
          autoComplete="email"
          placeholder="you@studio.com"
          className={inputClassName}
          {...register("email")}
        />
      </FormField>

      <FormField label="Password" error={errors.password?.message}>
        <PasswordInput
          autoComplete="current-password"
          placeholder="••••••••"
          className={inputClassName}
          {...register("password")}
        />
      </FormField>

      <div className="cinema-auth-form__row">
        <Link href="/forgot-password" className="cinema-auth-link">
          Forgot password?
        </Link>
      </div>

      {formError ? <AuthAlert variant="error">{formError}</AuthAlert> : null}

      <PillButton type="submit" variant="dark" arrow="right" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Signing in..." : "Sign in"}
      </PillButton>
    </form>
  );
}
