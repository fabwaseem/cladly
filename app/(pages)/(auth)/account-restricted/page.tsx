import { redirect } from "next/navigation";

import { restrictionRedirectPath } from "@/lib/auth/restriction-messages";

type AccountRestrictedPageProps = {
  searchParams: Promise<{
    error?: string;
    error_description?: string;
    email?: string;
  }>;
};

export default async function AccountRestrictedPage({
  searchParams,
}: AccountRestrictedPageProps) {
  const params = await searchParams;

  redirect(
    restrictionRedirectPath(
      params.error,
      params.error_description,
      params.email,
    ),
  );
}
