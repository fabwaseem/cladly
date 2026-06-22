import Link from "next/link";

import { Logo } from "@/components/common/logo";
import { cn } from "@/lib/utils";

type StandaloneMessageProps = {
  title: string;
  description: React.ReactNode;
  showLogo?: boolean;
  children?: React.ReactNode;
  className?: string;
};

export function StandaloneMessage({
  title,
  description,
  showLogo = true,
  children,
  className,
}: StandaloneMessageProps) {
  return (
    <article className={cn("cinema-standalone-card", className)}>
      <div className="cinema-standalone-card__panel">
        {showLogo ? (
          <div className="cinema-standalone-card__logo">
            <Link href="/" aria-label="Cladly home">
              <Logo size="md" />
            </Link>
          </div>
        ) : null}

        <h1 className="cinema-standalone-card__title">{title}</h1>
        <div className="cinema-standalone-card__description">{description}</div>

        {children ? (
          <div className="cinema-standalone-card__actions">{children}</div>
        ) : null}
      </div>
    </article>
  );
}
