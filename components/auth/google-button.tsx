"use client";

import { GoogleLogo } from "@phosphor-icons/react";

import { authClient } from "@/lib/auth-client";

type GoogleButtonProps = {
  label?: string;
  callbackURL?: string;
};

export function GoogleButton({
  label = "Continue with Google",
  callbackURL = "/dashboard",
}: GoogleButtonProps) {
  async function handleGoogleSignIn() {
    await authClient.signIn.social({
      provider: "google",
      callbackURL,
    });
  }

  return (
    <button type="button" className="cinema-auth-google" onClick={handleGoogleSignIn}>
      <GoogleLogo className="cinema-auth-google__icon" weight="duotone" />
      <span>{label}</span>
    </button>
  );
}
