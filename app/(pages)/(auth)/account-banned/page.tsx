import type { Metadata } from "next";
import { Suspense } from "react";

import { AccountBannedCard } from "@/components/auth/account-banned-card";

export const metadata: Metadata = {
  title: "Account banned",
  description: "Your Cladly account has been banned.",
  robots: { index: false, follow: false },
};

export default function AccountBannedPage() {
  return (
    <Suspense fallback={null}>
      <AccountBannedCard />
    </Suspense>
  );
}
