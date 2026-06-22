import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthCard } from "@/components/auth/auth-card";
import { AuthLink } from "@/components/auth/auth-link";
import { SignupForm } from "@/components/auth/signup-form";
import { readUsernameParam } from "@/lib/auth/pending-username";

export const metadata: Metadata = {
  title: "Create your page — free",
  description:
    "Sign up for Cladly — one beautiful page for all your links, content, and social profiles. Free at cladly.bio/yourname.",
  alternates: { canonical: "/signup" },
};

type SignupPageProps = {
  searchParams: Promise<{ username?: string }>;
};

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const params = await searchParams;
  const defaultUsername = readUsernameParam({
    get: (key) => (key === "username" ? (params.username ?? null) : null),
  });

  return (
    <AuthCard
      title="Create your page"
      description="Claim your link, add your profiles, and publish in minutes."
      footer={
        <>
          Already have an account? <AuthLink href="/login">Sign in</AuthLink>
        </>
      }
    >
      <Suspense fallback={null}>
        <SignupForm defaultUsername={defaultUsername} />
      </Suspense>
    </AuthCard>
  );
}
