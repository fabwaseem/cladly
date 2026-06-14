import type { UserAuthMethods } from "@/lib/auth/user-auth-methods";

export async function fetchAuthMethods(): Promise<UserAuthMethods> {
  const response = await fetch("/api/account/auth-methods");

  if (!response.ok) {
    throw new Error("Unable to load account security settings.");
  }

  return response.json() as Promise<UserAuthMethods>;
}
