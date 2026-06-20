"use client";

import {
  ArrowLeft,
  Article,
  ChartLineUp,
  CreditCard,
  FileText,
  List,
  ShieldCheck,
  Sparkle,
  UsersThree,
  X,
} from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { Logo } from "@/components/common/logo";
import { cn } from "@/lib/utils";

const SIDEBAR_WIDTH = "260px";

const NAV_ITEMS = [
  {
    href: "/admin",
    label: "Dashboard",
    icon: ChartLineUp,
    description: "Platform overview",
  },
  {
    href: "/admin/users",
    label: "Users",
    icon: UsersThree,
    description: "Manage accounts",
  },
  {
    href: "/admin/subscriptions",
    label: "Subscriptions",
    icon: CreditCard,
    description: "Plans & billing",
  },
  {
    href: "/admin/ai-usage",
    label: "AI Usage",
    icon: Sparkle,
    description: "Tokens & API cost",
  },
  {
    href: "/admin/pages",
    label: "Bio pages",
    icon: FileText,
    description: "Pages & analytics",
  },
  {
    href: "/admin/blog",
    label: "Blog",
    icon: Article,
    description: "Posts & taxonomy",
  },
] as const;

function SidebarNav({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav className="space-y-1 px-3">
      <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-clad-ink-muted">
        Menu
      </p>
      {NAV_ITEMS.map((item) => {
        const active =
          pathname === item.href ||
          (item.href !== "/admin" && pathname.startsWith(`${item.href}/`));
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "group relative flex items-start gap-3 rounded-clad-md px-3 py-2.5 transition-colors",
              active
                ? "bg-clad-accent-subtle text-clad-accent"
                : "text-clad-ink-muted hover:bg-clad-surface-2 hover:text-clad-ink",
            )}
          >
            {active ? (
              <span className="absolute bottom-2 left-0 top-2 w-0.5 rounded-full bg-clad-accent" />
            ) : null}
            <Icon
              className="mt-0.5 size-4.5 shrink-0"
              weight={active ? "fill" : "duotone"}
            />
            <span className="min-w-0">
              <span className="block text-sm font-semibold">{item.label}</span>
              <span className="block text-[11px] leading-snug opacity-80">
                {item.description}
              </span>
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

type AdminShellProps = {
  children: React.ReactNode;
};

export function AdminShell({ children }: AdminShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-clad-canvas">
      <aside
        className="fixed inset-y-0 left-0 z-50 hidden w-[260px] flex-col border-r border-clad-border-strong bg-clad-surface shadow-[4px_0_24px_rgba(18,16,14,0.04)] md:flex"
        style={{ width: SIDEBAR_WIDTH }}
      >
        <div className="border-b border-clad-border px-5 py-5">
          <Logo showWordmark />
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-clad-accent/20 bg-clad-accent-subtle px-2.5 py-1">
            <ShieldCheck className="size-3.5 text-clad-accent" weight="fill" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-clad-accent">
              Admin
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-4">
          <SidebarNav pathname={pathname} />
        </div>

        <div className="border-t border-clad-border p-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 rounded-clad-md border border-clad-border-strong bg-clad-surface-2/60 px-3 py-2.5 text-sm font-medium text-clad-ink-muted transition-colors hover:border-clad-accent/30 hover:bg-clad-accent-subtle hover:text-clad-accent"
          >
            <ArrowLeft className="size-4 shrink-0" />
            Back to app
          </Link>
        </div>
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-[60] md:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-clad-ink/40 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative flex h-full w-[280px] flex-col bg-clad-surface shadow-2xl">
            <div className="flex items-center justify-between border-b border-clad-border px-5 py-4">
              <Logo showWordmark />
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileOpen(false)}
                className="rounded-full p-1.5 text-clad-ink-muted hover:bg-clad-surface-2"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-4">
              <SidebarNav pathname={pathname} onNavigate={() => setMobileOpen(false)} />
            </div>
            <div className="border-t border-clad-border p-4">
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 text-sm font-medium text-clad-ink-muted"
              >
                <ArrowLeft className="size-4" />
                Back to app
              </Link>
            </div>
          </aside>
        </div>
      ) : null}

      <div className="flex min-h-dvh flex-col md:pl-[260px]">
        <header className="sticky top-0 z-40 border-b border-clad-border-strong bg-clad-surface/85 backdrop-blur-md">
          <div className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Open menu"
                className="rounded-clad-md border border-clad-border-strong p-2 text-clad-ink-muted transition-colors hover:bg-clad-surface-2 md:hidden"
                onClick={() => setMobileOpen(true)}
              >
                <List className="size-5" />
              </button>
              <div className="md:hidden">
                <Logo showWordmark size="sm" />
              </div>
            </div>

            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-clad-full border border-clad-border-strong bg-clad-surface px-3.5 py-2 text-sm font-medium text-clad-ink-muted transition-colors hover:border-clad-accent/30 hover:text-clad-accent sm:hidden"
            >
              <ArrowLeft className="size-4" />
              App
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1600px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
