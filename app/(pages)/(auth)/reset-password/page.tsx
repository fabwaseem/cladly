import Link from "next/link";
import { Suspense } from "react";

import { AuthCard } from "@/components/auth/auth-card";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export default function ResetPasswordPage() {
  return (
    <AuthCard
      title="Reset password"
      description="Enter the code from your email and choose a new password."
      footer={
        <>
          Need a new code?{" "}
          <Link
            href="/forgot-password"
            className="font-medium text-clad-accent hover:underline"
          >
            Request again
          </Link>
        </>
      }
    >
      <Suspense fallback={null}>
        <ResetPasswordForm />
      </Suspense>
    </AuthCard>
  );
}
