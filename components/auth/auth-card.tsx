"use client";

import Link from "next/link";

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
    <article className={cn("cinema-auth-card", className)}>
      <Link href="/" className="cinema-auth-card__back">
        ← Back to home
      </Link>

      <header className="cinema-auth-card__header">
        <h1 className="cinema-auth-card__title">{title}</h1>
        {description ? <p className="cinema-auth-card__description">{description}</p> : null}
      </header>

      <div className="cinema-auth-card__panel">
        <div className="cinema-auth-card__body">{children}</div>
        {footer ? <footer className="cinema-auth-card__footer">{footer}</footer> : null}
      </div>
    </article>
  );
}
