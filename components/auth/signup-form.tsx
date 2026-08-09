"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { AuthAlert } from "@/components/auth/auth-alert";
import { AuthContinueButton } from "@/components/auth/auth-continue-button";
import { AuthDivider } from "@/components/auth/auth-divider";
import { GoogleButton } from "@/components/auth/google-button";
import { AuthLink } from "@/components/auth/auth-link";
import { AuthSplitPanel } from "@/components/auth/auth-split-panel";
import { useOtpResendCooldown } from "@/components/auth/use-otp-resend-cooldown";
import { EmailInput } from "@/components/ui/email-input";
import { UsernameInput } from "@/components/ui/username-input";
import { authClient } from "@/lib/auth-client";
import {
  buildOnboardingHref,
  normalizePendingUsername,
  parsePendingUsername,
  readStoredPendingUsername,
  storePendingUsername,
} from "@/lib/auth/pending-username";
import { restrictionRedirectPath } from "@/lib/auth/restriction-messages";
import { toast } from "@/lib/toast";
import {
  emailOtpSchema,
  signupEmailSchema,
  signupUsernameSchema,
  type EmailOtpInput,
  type SignupEmailInput,
  type SignupUsernameInput,
} from "@/lib/validations/auth";

type Step = "email" | "username" | "otp";

type SignupFormProps = {
  defaultUsername?: string;
};

export function SignupForm({ defaultUsername = "" }: SignupFormProps) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("email");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [usernameSuggestions, setUsernameSuggestions] = useState<string[]>([]);
  const [googleCallbackUrl, setGoogleCallbackUrl] = useState("/onboarding");
  const { cooldown: resendCooldown, restartCooldown, canResend } = useOtpResendCooldown(
    step === "otp",
  );

  const emailForm = useForm<SignupEmailInput>({
    resolver: zodResolver(signupEmailSchema),
    defaultValues: { email: "" },
  });

  const usernameForm = useForm<SignupUsernameInput>({
    resolver: zodResolver(signupUsernameSchema),
    defaultValues: { username: defaultUsername },
  });

  const otpForm = useForm<EmailOtpInput>({
    resolver: zodResolver(emailOtpSchema),
    defaultValues: { email: "", otp: "" },
  });

  useEffect(() => {
    if (defaultUsername) {
      usernameForm.setValue("username", defaultUsername);
      storePendingUsername(defaultUsername);
    }

    const pending =
      parsePendingUsername(defaultUsername) ?? readStoredPendingUsername();
    setGoogleCallbackUrl(buildOnboardingHref(pending));
  }, [defaultUsername, usernameForm]);

  const otpEmail = otpForm.watch("email");

  const panelCopy =
    step === "email"
      ? {
          title: "Create your page",
          description: "Start with your email. We'll help you claim your link next.",
        }
      : step === "username"
        ? {
            title: "Choose your username",
            description:
              "Try something similar to your social handles for easy recognition.",
          }
        : {
            title: "Check your email",
            description: "Enter the 6-digit code we sent you to finish signing up.",
          };

  async function handleEmailContinue(values: SignupEmailInput) {
    setFormError(null);
    setIsSending(true);

    try {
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

        if (!check.available && !check.reactivate) {
          if (check.reason === "google") {
            toast.error(
              "This email is already registered using Google. Sign in with Google instead.",
            );
          } else {
            toast.error("This email is already registered. Sign in instead.");
          }
          return;
        }

        if (check.reactivate) {
          toast.success("Welcome back — we'll restore your account after you verify.");
        }
      }

      emailForm.setValue("email", values.email);
      setStep("username");
    } finally {
      setIsSending(false);
    }
  }

  async function handleUsernameContinue(values: SignupUsernameInput) {
    setFormError(null);
    setUsernameSuggestions([]);
    setIsCheckingUsername(true);

    try {
      const checkResponse = await fetch("/api/auth/check-signup-username", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: values.username }),
      });

      const result = (await checkResponse.json()) as {
        available: boolean;
        reason: string | null;
        suggestions?: string[];
      };

      if (!result.available) {
        setFormError(result.reason ?? "That username is already taken");
        setUsernameSuggestions(result.suggestions ?? []);
        return;
      }

      storePendingUsername(values.username);

      const email = emailForm.getValues("email");
      const sendResult = await authClient.emailOtp.sendVerificationOtp({
        email,
        type: "sign-in",
      });

      if (sendResult.error) {
        setFormError(sendResult.error.message ?? "Unable to send verification code.");
        return;
      }

      otpForm.setValue("email", email);
      otpForm.setValue("otp", "");
      setStep("otp");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not check username");
    } finally {
      setIsCheckingUsername(false);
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

    router.push(buildOnboardingHref(usernameForm.getValues("username")));
    router.refresh();
  }

  async function handleResend() {
    const email = otpForm.getValues("email");
    if (!email) return;

    setFormError(null);
    setIsSending(true);

    try {
      const result = await authClient.emailOtp.sendVerificationOtp({
        email,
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
          We sent a 6-digit code to <strong>{otpEmail}</strong>.
        </AuthAlert>

        <div className="auth-split-form__field">
          <label className="auth-split-form__label" htmlFor="signup-otp">
            Verification code
          </label>
          <input
            id="signup-otp"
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

        <AuthContinueButton loading={isVerifying}>Create account</AuthContinueButton>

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
            setStep("username");
            setFormError(null);
            setIsVerifying(false);
          }}
        >
          Change username
        </button>
      </form>
    );
  } else if (step === "username") {
    formContent = (
      <form onSubmit={usernameForm.handleSubmit(handleUsernameContinue)} className="auth-split-form">
        <div className="auth-split-form__field">
          <UsernameInput
            id="signup-username"
            placeholder="yourname"
            error={
              usernameForm.formState.errors.username?.message ?? formError
            }
            suggestions={usernameSuggestions}
            onSelectSuggestion={(suggestion) => {
              usernameForm.setValue("username", suggestion, { shouldValidate: true });
              setFormError(null);
              setUsernameSuggestions([]);
            }}
            {...usernameForm.register("username", {
              onChange: (event) => {
                event.target.value = normalizePendingUsername(event.target.value);
                setFormError(null);
                setUsernameSuggestions([]);
              },
            })}
          />
        </div>

        <AuthContinueButton loading={isCheckingUsername}>Continue</AuthContinueButton>

        <button
          type="button"
          className="auth-split-form__text-btn"
          onClick={() => {
            setStep("email");
            setFormError(null);
            setUsernameSuggestions([]);
          }}
        >
          Change email
        </button>
      </form>
    );
  } else {
    formContent = (
      <form onSubmit={emailForm.handleSubmit(handleEmailContinue)} className="auth-split-form">
        <GoogleButton
          label="Sign up with Google"
          callbackURL={googleCallbackUrl}
          onBeforeSignIn={() => {
            const pending =
              parsePendingUsername(defaultUsername) ??
              readStoredPendingUsername();
            if (pending) {
              storePendingUsername(pending);
            }
            return true;
          }}
        />

        <AuthDivider />

        <div className="auth-split-form__field">
          <label className="auth-split-form__label" htmlFor="signup-email">
            Email
          </label>
          <EmailInput
            id="signup-email"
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
        step === "username"
          ? () => {
              setStep("email");
              setFormError(null);
            }
          : step === "otp"
            ? () => {
                setStep("username");
                setFormError(null);
                setIsVerifying(false);
              }
            : undefined
      }
      backLabel="Back"
      animationKey={step}
      footer={
        step === "email" ? (
          <>
            Already have an account? <AuthLink href="/login">Sign in</AuthLink>
          </>
        ) : undefined
      }
    >
      {formContent}
    </AuthSplitPanel>
  );
}
