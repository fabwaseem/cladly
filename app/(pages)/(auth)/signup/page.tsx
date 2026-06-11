import type { Metadata } from "next";
import Link from "next/link";

import { AuthCard } from "@/components/auth/auth-card";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata: Metadata = {
  title: "Create your page — free",
  description:
    "Sign up for Cladly and publish a profession-native link-in-bio at cladly.bio/yourname. Pick your skin, add your links, go live in under 3 minutes.",
  alternates: { canonical: "/signup" },
};

export default function SignupPage() {
  return (
    <AuthCard
      title="Create your page"
      description="Pick your profession. Your link-in-bio goes live in minutes."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-clad-accent hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <SignupForm />
    </AuthCard>
  );
}
