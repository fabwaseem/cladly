import Link from "next/link";
import { Suspense } from "react";

import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/login-form";

type LoginPageProps = {
  searchParams: Promise<{ reset?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const resetSuccess = params.reset === "success";

  return (
    <AuthCard
      title="Welcome back"
      description="Sign in to manage your Cladly page."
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
