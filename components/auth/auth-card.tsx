import Link from "next/link";

import { Logo } from "@/components/common/logo";
import { cn } from "@/lib/utils";

type AuthCardProps = {
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
};

export function AuthCard({
  title,
  description,
  children,
  footer,
  className,
}: AuthCardProps) {
  return (
    <div className={cn("mx-auto w-full max-w-md", className)}>
      <div className="mb-8 flex justify-center">
        <Logo size="md" />
      </div>

      <div className="rounded-clad-xl border border-clad-border bg-clad-surface p-8 shadow-[0_24px_80px_var(--clad-shadow-layer)]">
        <div className="mb-8 text-center">
          <h1 className="font-display text-3xl font-bold tracking-tight text-clad-ink">
            {title}
          </h1>
          {description ? (
            <p className="mt-2 text-sm leading-relaxed text-clad-ink-muted">
              {description}
            </p>
          ) : null}
        </div>

        {children}
      </div>

      {footer ? (
        <div className="mt-6 text-center text-sm text-clad-ink-muted">{footer}</div>
      ) : null}

      <p className="mt-8 text-center text-xs text-clad-ink-muted">
        <Link href="/" className="font-medium text-clad-accent hover:underline">
          Back to home
        </Link>
      </p>
    </div>
  );
}
