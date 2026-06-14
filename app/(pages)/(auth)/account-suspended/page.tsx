import type { Metadata } from "next";
import { Suspense } from "react";

import { AccountSuspendedCard } from "@/components/auth/account-suspended-card";

export const metadata: Metadata = {
  title: "Account suspended",
  description: "Your Cladly account is temporarily suspended.",
  robots: { index: false, follow: false },
};

export default function AccountSuspendedPage() {
  return (
    <Suspense fallback={null}>
      <AccountSuspendedCard />
    </Suspense>
  );
}
