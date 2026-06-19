"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/hooks/use-auth";

type NavbarAuthActionsProps = {
  onNavigate?: () => void;
  mobile?: boolean;
  isLoggedIn?: boolean;
};

function NavbarAuthActionsResolved({
  onNavigate,
  mobile = false,
  isLoggedIn,
}: NavbarAuthActionsProps & { isLoggedIn: boolean }) {
  if (isLoggedIn) {
    return (
      <Button
        size={mobile ? "default" : "sm"}
        className={mobile ? "w-full" : undefined}
        asChild
      >
        <Link href="/dashboard" onClick={onNavigate}>
          Dashboard
        </Link>
      </Button>
    );
  }

  if (mobile) {
    return (
      <div className="flex flex-col gap-2">
        <Button variant="secondary" asChild>
          <Link href="/login" onClick={onNavigate}>
            Log in
          </Link>
        </Button>
        <Button asChild>
          <Link href="/signup" onClick={onNavigate}>
            Create your page
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <Button variant="ghost" size="sm" className="hidden sm:inline-flex" asChild>
        <Link href="/login">Log in</Link>
      </Button>
      <Button size="sm" className="hidden sm:inline-flex" asChild>
        <Link href="/signup">Create your page</Link>
      </Button>
    </>
  );
}

function NavbarAuthActionsClient({
  onNavigate,
  mobile = false,
}: Omit<NavbarAuthActionsProps, "isLoggedIn">) {
  const { isLoggedIn, isPending } = useAuth();

  if (isPending) {
    return (
      <div
        className={
          mobile
            ? "h-11 w-full rounded-full bg-clad-surface-2"
            : "h-9 w-24 rounded-full bg-clad-surface-2"
        }
        aria-hidden
      />
    );
  }

  return (
    <NavbarAuthActionsResolved
      onNavigate={onNavigate}
      mobile={mobile}
      isLoggedIn={isLoggedIn}
    />
  );
}

export function NavbarAuthActions({
  onNavigate,
  mobile = false,
  isLoggedIn,
}: NavbarAuthActionsProps) {
  if (isLoggedIn !== undefined) {
    return (
      <NavbarAuthActionsResolved
        onNavigate={onNavigate}
        mobile={mobile}
        isLoggedIn={isLoggedIn}
      />
    );
  }

  return <NavbarAuthActionsClient onNavigate={onNavigate} mobile={mobile} />;
}
