"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { List, X } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

import { Logo } from "@/components/common/logo";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { NavbarAuthActions } from "@/components/landing/navbar-auth-actions";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { useActiveSection } from "@/lib/hooks/use-active-section";
import { useNavbarScroll } from "@/lib/hooks/use-navbar-scroll";
import { transitions } from "@/lib/motion";
import { cn } from "@/lib/utils";

const allLinks = [
  { href: "/#features", label: "Features", id: "features" },
  { href: "/#skins", label: "Skins", id: "skins" },
  { href: "/#insights", label: "Insight", id: "insights" },
  { href: "/#pricing", label: "Pricing", id: "pricing" },
  { href: "/#faq", label: "FAQ", id: "faq" },
  { href: "/blog", label: "Blog", id: "blog" },
] as const;

function getNavLinks(showPricing: boolean) {
  return showPricing
    ? allLinks
    : allLinks.filter((link) => link.id !== "pricing");
}

type NavLinkProps = {
  href: string;
  label: string;
  isActive: boolean;
  onClick?: () => void;
  className?: string;
};

function NavLink({ href, label, isActive, onClick, className }: NavLinkProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "relative py-1 text-sm font-medium transition-colors",
        isActive ? "text-clad-accent" : "text-clad-ink-muted hover:text-clad-ink",
        className,
      )}
    >
      {label}
      {isActive && (
        <motion.span
          layoutId="nav-active-indicator"
          className="absolute -bottom-1 left-0 right-0 mx-auto h-0.5 w-full max-w-8 rounded-full bg-clad-accent"
          transition={transitions.spring}
        />
      )}
    </Link>
  );
}

export function Navbar({
  showPricing = true,
  isLoggedIn = false,
}: {
  showPricing?: boolean;
  isLoggedIn?: boolean;
}) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isBlog = pathname.startsWith("/blog");
  const links = getNavLinks(showPricing);
  const sectionIds = links.map((link) => link.id);
  const [mobileOpen, setMobileOpen] = useState(false);
  const scrollVisible = useNavbarScroll();
  const activeSection = useActiveSection(isHome ? sectionIds : []);
  const showNavbar = !isHome || scrollVisible || mobileOpen;

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    const closeOnResize = () => {
      if (window.innerWidth >= 768) setMobileOpen(false);
    };
    window.addEventListener("resize", closeOnResize);
    return () => window.removeEventListener("resize", closeOnResize);
  }, []);

  function closeMobileMenu() {
    setMobileOpen(false);
  }

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-50 border-b border-clad-border bg-clad-glass backdrop-blur-xl backdrop-saturate-150"
        initial={false}
        animate={{
          y: showNavbar ? 0 : "-100%",
          opacity: showNavbar ? 1 : 0,
        }}
        transition={transitions.smooth}
      >
        <Container className="flex h-16 items-center justify-between gap-4">
          <Logo size="sm" />

          <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
            {links.map((link) => (
              <NavLink
                key={link.href}
                href={link.href}
                label={link.label}
                isActive={
                  link.id === "blog"
                    ? isBlog
                    : isHome && activeSection === link.id
                }
              />
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <ThemeToggle />
            <NavbarAuthActions isLoggedIn={isLoggedIn} />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              onClick={() => setMobileOpen((open) => !open)}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" weight="duotone" />
              ) : (
                <List className="h-5 w-5" weight="duotone" />
              )}
            </Button>
          </div>
        </Container>

        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              id="mobile-nav"
              aria-label="Mobile"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={transitions.smooth}
              className="overflow-hidden border-t border-clad-border md:hidden"
            >
              <Container className="flex flex-col gap-1 py-4">
                {links.map((link, index) => (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ ...transitions.subtle, delay: index * 0.05 }}
                  >
                    <Link
                      href={link.href}
                      onClick={closeMobileMenu}
                      className={cn(
                        "flex items-center rounded-clad-md px-3 py-3 text-base font-medium transition-colors",
                        link.id === "blog"
                          ? isBlog
                            ? "bg-clad-accent-subtle text-clad-accent"
                            : "text-clad-ink-muted hover:bg-clad-surface-2 hover:text-clad-ink"
                          : isHome && activeSection === link.id
                            ? "bg-clad-accent-subtle text-clad-accent"
                            : "text-clad-ink-muted hover:bg-clad-surface-2 hover:text-clad-ink",
                      )}
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                ))}

                <div className="mt-3 border-t border-clad-border pt-4">
                  <NavbarAuthActions
                    mobile
                    isLoggedIn={isLoggedIn}
                    onNavigate={closeMobileMenu}
                  />
                </div>
              </Container>
            </motion.nav>
          )}
        </AnimatePresence>
      </motion.header>

      <div className="h-16 shrink-0" aria-hidden />
    </>
  );
}
