import Link from "next/link";

import { cn } from "@/lib/utils";

type AuthLinkProps = {
  href: string;
  children: React.ReactNode;
  className?: string;
};

export function AuthLink({ href, children, className }: AuthLinkProps) {
  return (
    <Link href={href} className={cn("cinema-auth-link", className)}>
      {children}
    </Link>
  );
}
