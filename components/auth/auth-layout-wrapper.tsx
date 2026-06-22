"use client";

import { AuthSplitLayout } from "@/components/auth/auth-split-layout";

export function AuthLayoutWrapper({ children }: { children: React.ReactNode }) {
  return <AuthSplitLayout>{children}</AuthSplitLayout>;
}
