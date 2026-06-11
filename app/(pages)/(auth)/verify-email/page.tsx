import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AuthCard } from "@/components/auth/auth-card";
import { VerifyEmailForm } from "@/components/auth/verify-email-form";

export const metadata: Metadata = {
  title: "Verify your email",
  robots: { index: false, follow: false },
};

export default function VerifyEmailPage() {
  return (
    <AuthCard
      title="Verify your email"
      description="Enter the 6-digit code we sent to your inbox."
      footer={
        <>
          Wrong email?{" "}
          <Link href="/signup" className="font-medium text-clad-accent hover:underline">
            Start over
          </Link>
        </>
      }
    >
      <Suspense fallback={null}>
        <VerifyEmailForm />
      </Suspense>
    </AuthCard>
  );
}
