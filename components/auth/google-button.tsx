"use client";

import { authClient } from "@/lib/auth-client";

import { GoogleIcon } from "@/components/auth/google-icon";

type GoogleButtonProps = {
  label?: string;
  callbackURL?: string;
  onBeforeSignIn?: () => boolean | Promise<boolean>;
};

export function GoogleButton({
  label = "Continue with Google",
  callbackURL = "/dashboard",
  onBeforeSignIn,
}: GoogleButtonProps) {
  async function handleGoogleSignIn() {
    if (onBeforeSignIn) {
      const allowed = await onBeforeSignIn();
      if (!allowed) return;
    }

    await authClient.signIn.social({
      provider: "google",
      callbackURL,
    });
  }

  return (
    <button type="button" className="cinema-auth-google" onClick={handleGoogleSignIn}>
      <span className="cinema-auth-google__icon-wrap" aria-hidden>
        <GoogleIcon className="cinema-auth-google__icon" />
      </span>
      <span className="cinema-auth-google__label">{label}</span>
    </button>
  );
}
