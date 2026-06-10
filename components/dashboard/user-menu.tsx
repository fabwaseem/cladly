"use client";

import { CaretDown, Gear, SignOut, User } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { Avatar } from "@/components/ui/avatar";
import { signOut } from "@/lib/auth-client";
import { type DashboardTab } from "@/lib/dashboard/mock-data";
import { useAuth } from "@/lib/hooks/use-auth";
import { transitions } from "@/lib/motion";
import { cn } from "@/lib/utils";

type UserMenuProps = {
  onTabChange?: (tab: DashboardTab) => void;
};

type MenuPosition = {
  top: number;
  right: number;
};

export function UserMenu({ onTabChange }: UserMenuProps) {
  const router = useRouter();
  const { user, isPending } = useAuth();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [position, setPosition] = useState<MenuPosition>({ top: 0, right: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  function updatePosition() {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    setPosition({
      top: rect.bottom + 8,
      right: Math.max(16, window.innerWidth - rect.right),
    });
  }

  useEffect(() => {
    if (!open) return;

    updatePosition();

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (
        !triggerRef.current?.contains(target) &&
        !document.getElementById("user-menu-dropdown")?.contains(target)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    function handleLayoutChange() {
      updatePosition();
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("resize", handleLayoutChange);
    window.addEventListener("scroll", handleLayoutChange, true);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("resize", handleLayoutChange);
      window.removeEventListener("scroll", handleLayoutChange, true);
    };
  }, [open]);

  async function handleSignOut() {
    setOpen(false);
    await signOut();
    router.push("/");
    router.refresh();
  }

  if (isPending) {
    return <div className="h-9 w-9 rounded-full bg-clad-surface-2" aria-hidden />;
  }

  if (!user) return null;

  const dropdown =
    mounted && open ? (
      <AnimatePresence>
        <motion.div
          id="user-menu-dropdown"
          role="menu"
          initial={{ opacity: 0, y: 8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.98 }}
          transition={transitions.subtle}
          style={{
            position: "fixed",
            top: position.top,
            right: position.right,
            zIndex: 200,
          }}
          className="w-64 overflow-hidden rounded-clad-lg border border-clad-border-strong bg-clad-surface shadow-[0_20px_60px_rgba(18,16,14,0.18)]"
        >
          <div className="border-b border-clad-border bg-clad-surface-2 px-4 py-3">
            <div className="flex items-center gap-3">
              <Avatar name={user.name} image={user.image} size="md" />
              <div className="min-w-0">
                <p className="truncate font-medium text-clad-ink">{user.name}</p>
                <p className="truncate text-xs text-clad-ink-muted">{user.email}</p>
              </div>
            </div>
          </div>

          <div className="bg-clad-surface p-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onTabChange?.("page");
                setOpen(false);
              }}
              className="flex w-full items-center gap-2.5 rounded-clad-md px-3 py-2.5 text-left text-sm font-medium text-clad-ink-muted transition-colors hover:bg-clad-surface-2 hover:text-clad-ink"
            >
              <User className="h-4 w-4" weight="duotone" />
              Your page
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onTabChange?.("settings");
                setOpen(false);
              }}
              className="flex w-full items-center gap-2.5 rounded-clad-md px-3 py-2.5 text-left text-sm font-medium text-clad-ink-muted transition-colors hover:bg-clad-surface-2 hover:text-clad-ink"
            >
              <Gear className="h-4 w-4" weight="duotone" />
              Settings
            </button>
          </div>

          <div className="border-t border-clad-border bg-clad-surface p-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={handleSignOut}
              className="flex w-full items-center gap-2.5 rounded-clad-md px-3 py-2.5 text-left text-sm font-medium text-clad-error transition-colors hover:bg-clad-error/5"
            >
              <SignOut className="h-4 w-4" weight="duotone" />
              Log out
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    ) : null;

  return (
    <div ref={rootRef} className="relative z-50">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          if (!open) updatePosition();
          setOpen((value) => !value);
        }}
        aria-expanded={open}
        aria-haspopup="menu"
        className={cn(
          "flex items-center gap-2 rounded-full border border-clad-border bg-clad-surface py-1 pl-1 pr-2.5 transition-colors hover:border-clad-accent/25 hover:bg-clad-surface-2",
          open && "border-clad-accent/30 bg-clad-surface-2",
        )}
      >
        <Avatar name={user.name} image={user.image} size="sm" />
        <span className="hidden max-w-[7rem] truncate text-sm font-medium text-clad-ink sm:inline">
          {user.name}
        </span>
        <CaretDown
          className={cn(
            "h-3.5 w-3.5 text-clad-ink-muted transition-transform",
            open && "rotate-180",
          )}
          weight="bold"
        />
      </button>

      {mounted ? createPortal(dropdown, document.body) : null}
    </div>
  );
}
