"use client";

import { GoogleLogo } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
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
    <Button
      type="button"
      variant="secondary"
      className="w-full"
      onClick={handleGoogleSignIn}
    >
      <GoogleLogo className="h-5 w-5" weight="duotone" />
      {label}
    </Button>
  );
}
