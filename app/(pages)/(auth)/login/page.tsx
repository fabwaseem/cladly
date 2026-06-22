import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthAlert } from "@/components/auth/auth-alert";
import { AuthCard } from "@/components/auth/auth-card";
import { AuthLink } from "@/components/auth/auth-link";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Log in",
  description:
    "Sign in to Cladly to edit your page, manage links, and track views and clicks across your audience.",
  alternates: { canonical: "/login" },
};

type LoginPageProps = {
  searchParams: Promise<{ reset?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const resetSuccess = params.reset === "success";

  return (
    <AuthCard
      title="Sign in to Cladly"
      description="Edit your page, links, and analytics."
      footer={
        <>
          Don&apos;t have an account? <AuthLink href="/signup">Create one</AuthLink>
        </>
      }
    >
      {resetSuccess ? (
        <AuthAlert variant="success" className="mb-5">
          Password updated. Sign in with your new password.
        </AuthAlert>
      ) : null}

      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}
