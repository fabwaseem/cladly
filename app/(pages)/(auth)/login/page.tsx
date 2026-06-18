import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AuthCard } from "@/components/auth/auth-card";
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
      title="Welcome back"
      description="Sign in to edit your page, links, and analytics."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="font-medium text-clad-accent hover:underline">
            Create one
          </Link>
        </>
      }
    >
      {resetSuccess ? (
        <p className="mb-5 rounded-clad-md border border-clad-success/20 bg-clad-success/5 px-4 py-3 text-sm text-clad-success">
          Password updated. Sign in with your new password.
        </p>
      ) : null}

      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}
