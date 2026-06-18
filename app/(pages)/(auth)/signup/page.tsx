import type { Metadata } from "next";
import Link from "next/link";

import { AuthCard } from "@/components/auth/auth-card";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata: Metadata = {
  title: "Create your page — free",
  description:
    "Sign up for Cladly — one beautiful page for all your links, content, and social profiles. Free at cladly.bio/yourname.",
  alternates: { canonical: "/signup" },
};

export default function SignupPage() {
  return (
    <AuthCard
      title="Create your page"
      description="Claim your link, add your profiles, and publish in minutes."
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
