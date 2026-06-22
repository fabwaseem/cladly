"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { AuthAlert } from "@/components/auth/auth-alert";
import { AuthContinueButton } from "@/components/auth/auth-continue-button";
import { AuthDivider } from "@/components/auth/auth-divider";
import { AuthLink } from "@/components/auth/auth-link";
import { AuthSplitPanel } from "@/components/auth/auth-split-panel";
import { useOtpResendCooldown } from "@/components/auth/use-otp-resend-cooldown";
import { GoogleButton } from "@/components/auth/google-button";
import { EmailInput } from "@/components/ui/email-input";
import { authClient } from "@/lib/auth-client";
import { restrictionRedirectPath } from "@/lib/auth/restriction-messages";
import { safeCallbackUrl } from "@/lib/safe-redirect";
import {
  emailOtpSchema,
  loginEmailSchema,
  type EmailOtpInput,
  type LoginEmailInput,
} from "@/lib/validations/auth";

type Step = "email" | "otp";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = safeCallbackUrl(searchParams.get("callbackUrl"));
  const [step, setStep] = useState<Step>("email");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const { cooldown: resendCooldown, restartCooldown, canResend } = useOtpResendCooldown(
    step === "otp",
  );

  const emailForm = useForm<LoginEmailInput>({
    resolver: zodResolver(loginEmailSchema),
    defaultValues: { email: searchParams.get("email") ?? "" },
  });

  const otpForm = useForm<EmailOtpInput>({
    resolver: zodResolver(emailOtpSchema),
    defaultValues: {
      email: searchParams.get("email") ?? "",
      otp: "",
    },
  });

  const email = otpForm.watch("email");

  const panelCopy =
    step === "email"
      ? {
          title: "Welcome back",
          description: "Enter your email and we'll send you a one-time sign-in code.",
        }
      : {
          title: "Check your email",
          description: "Enter the 6-digit code we sent you to sign in.",
        };

  async function handleSendCode(values: LoginEmailInput) {
    setFormError(null);
    setIsSending(true);

    try {
      const checkResponse = await fetch("/api/auth/check-login-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: values.email }),
      });

      if (checkResponse.ok) {
        const check = (await checkResponse.json()) as { ok: boolean };
        if (!check.ok) {
          setFormError("No account found for this email. Create a page first.");
          return;
        }
      }

      const result = await authClient.emailOtp.sendVerificationOtp({
        email: values.email,
        type: "sign-in",
      });

      if (result.error) {
        setFormError(result.error.message ?? "Unable to send sign-in code.");
        return;
      }

      otpForm.setValue("email", values.email);
      otpForm.setValue("otp", "");
      setStep("otp");
    } finally {
      setIsSending(false);
    }
  }

  async function handleVerifyCode(values: EmailOtpInput) {
    setFormError(null);
    setIsVerifying(true);

    const result = await authClient.signIn.emailOtp({
      email: values.email,
      otp: values.otp,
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

      setFormError(result.error.message ?? "Invalid or expired code.");
      setIsVerifying(false);
      return;
    }

    router.push(callbackUrl);
    router.refresh();
  }

  async function handleResend() {
    const currentEmail = otpForm.getValues("email");
    if (!currentEmail) return;

    setFormError(null);
    setIsSending(true);

    try {
      const result = await authClient.emailOtp.sendVerificationOtp({
        email: currentEmail,
        type: "sign-in",
      });

      if (result.error) {
        setFormError(result.error.message ?? "Unable to resend code.");
        return;
      }

      restartCooldown();
    } finally {
      setIsSending(false);
    }
  }

  let formContent: React.ReactNode;

  if (step === "otp") {
    formContent = (
      <form onSubmit={otpForm.handleSubmit(handleVerifyCode)} className="auth-split-form">
        <AuthAlert variant="success">
          We sent a 6-digit code to <strong>{email}</strong>.
        </AuthAlert>

        <div className="auth-split-form__field">
          <label className="auth-split-form__label" htmlFor="login-otp">
            Sign-in code
          </label>
          <input
            id="login-otp"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="6-digit code"
            maxLength={6}
            className="auth-split-form__input"
            style={{ textAlign: "center", letterSpacing: "0.35em" }}
            {...otpForm.register("otp")}
          />
          {otpForm.formState.errors.otp?.message ? (
            <p className="auth-split-form__error">{otpForm.formState.errors.otp.message}</p>
          ) : null}
        </div>

        {formError ? <AuthAlert variant="error">{formError}</AuthAlert> : null}

        <AuthContinueButton loading={isVerifying}>Sign in</AuthContinueButton>

        <button
          type="button"
          className="auth-split-form__text-btn"
          disabled={isSending || !canResend}
          onClick={() => void handleResend()}
        >
          {isSending
            ? "Sending..."
            : canResend
              ? "Resend code"
              : `Resend code in ${resendCooldown}s`}
        </button>

        <button
          type="button"
          className="auth-split-form__text-btn"
          onClick={() => {
            setStep("email");
            setFormError(null);
            setIsVerifying(false);
          }}
        >
          Use a different email
        </button>
      </form>
    );
  } else {
    formContent = (
      <form onSubmit={emailForm.handleSubmit(handleSendCode)} className="auth-split-form">
        <GoogleButton label="Sign in with Google" callbackURL={callbackUrl} />

        <AuthDivider />

        <div className="auth-split-form__field">
          <label className="auth-split-form__label" htmlFor="login-email">
            Email
          </label>
          <EmailInput
            id="login-email"
            placeholder="you@studio.com"
            inputClassName="auth-split-form__input"
            {...emailForm.register("email")}
          />
          {emailForm.formState.errors.email?.message ? (
            <p className="auth-split-form__error">{emailForm.formState.errors.email.message}</p>
          ) : null}
        </div>

        {formError ? <AuthAlert variant="error">{formError}</AuthAlert> : null}

        <AuthContinueButton loading={isSending}>Continue</AuthContinueButton>
      </form>
    );
  }

  return (
    <AuthSplitPanel
      title={panelCopy.title}
      description={panelCopy.description}
      backHref={step === "email" ? "/" : null}
      onBack={
        step === "otp"
          ? () => {
              setStep("email");
              setFormError(null);
              setIsVerifying(false);
            }
          : undefined
      }
      animationKey={step}
      footer={
        step === "email" ? (
          <>
            Don&apos;t have an account? <AuthLink href="/signup">Create one</AuthLink>
          </>
        ) : undefined
      }
    >
      {formContent}
    </AuthSplitPanel>
  );
}
