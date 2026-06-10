"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";

import { transitions } from "@/lib/motion";
import { cn } from "@/lib/utils";

type DropdownAlign = "start" | "end";

type DropdownPosition = {
  top: number;
  left?: number;
  right?: number;
  minWidth?: number;
};

type DropdownContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  dropdownId: string;
  triggerRef: RefObject<HTMLButtonElement | null>;
};

const DropdownContext = createContext<DropdownContextValue | null>(null);

function useDropdownContext() {
  const context = useContext(DropdownContext);
  if (!context) {
    throw new Error("Dropdown components must be used within Dropdown");
  }
  return context;
}

type DropdownProps = {
  children: ReactNode;
  id?: string;
};

export function Dropdown({ children, id }: DropdownProps) {
  const generatedId = useId();
  const dropdownId = id ?? generatedId;
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <DropdownContext.Provider value={{ open, setOpen, dropdownId, triggerRef }}>
      <div className="relative">{children}</div>
    </DropdownContext.Provider>
  );
}

type DropdownTriggerProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  hasPopup?: "menu" | "listbox";
};

export function DropdownTrigger({
  className,
  children,
  onClick,
  hasPopup = "listbox",
  ...props
}: DropdownTriggerProps) {
  const { open, setOpen, triggerRef, dropdownId } = useDropdownContext();

  return (
    <button
      ref={triggerRef}
      type="button"
      aria-expanded={open}
      aria-controls={dropdownId}
      aria-haspopup={hasPopup}
      onClick={(event) => {
        setOpen(!open);
        onClick?.(event);
      }}
      className={className}
      {...props}
    >
      {children}
    </button>
  );
}

type DropdownContentProps = {
  children: ReactNode;
  align?: DropdownAlign;
  matchTriggerWidth?: boolean;
  className?: string;
  role?: "menu" | "listbox";
};

export function DropdownContent({
  children,
  align = "end",
  matchTriggerWidth = false,
  className,
  role = "menu",
}: DropdownContentProps) {
  const { open, setOpen, dropdownId, triggerRef } = useDropdownContext();
  const [mounted, setMounted] = useState(false);
  const [position, setPosition] = useState<DropdownPosition>({ top: 0 });

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    setPosition({
      top: rect.bottom + 8,
      left: align === "start" ? Math.max(16, rect.left) : undefined,
      right:
        align === "end" ? Math.max(16, window.innerWidth - rect.right) : undefined,
      minWidth: matchTriggerWidth ? rect.width : undefined,
    });
  }, [align, triggerRef]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    updatePosition();

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (
        !triggerRef.current?.contains(target) &&
        !document.getElementById(dropdownId)?.contains(target)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    function handleResize() {
      updatePosition();
    }

    function handleScroll(event: Event) {
      const panel = document.getElementById(dropdownId);
      const target = event.target;
      if (target instanceof Node && panel?.contains(target)) {
        return;
      }
      setOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", handleScroll, true);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [dropdownId, open, setOpen, triggerRef, updatePosition]);

  const panel =
    mounted && open ? (
      <AnimatePresence>
        <motion.div
          id={dropdownId}
          role={role}
          initial={{ opacity: 0, y: 8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.98 }}
          transition={transitions.subtle}
          style={{
            position: "fixed",
            top: position.top,
            left: position.left,
            right: position.right,
            minWidth: position.minWidth,
            zIndex: 200,
          }}
          className={cn(
            "scrollbar-none rounded-clad-lg border border-clad-border-strong bg-clad-surface shadow-[0_20px_60px_rgba(18,16,14,0.18)]",
            className,
          )}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    ) : null;

  return mounted ? createPortal(panel, document.body) : null;
}

type DropdownGroupProps = {
  label?: string;
  children: ReactNode;
  className?: string;
};

export function DropdownGroup({ label, children, className }: DropdownGroupProps) {
  return (
    <div className={className}>
      {label ? (
        <p className="px-3 pb-1 pt-2 font-mono text-[10px] uppercase tracking-widest text-clad-ink-muted">
          {label}
        </p>
      ) : null}
      <div className="p-1.5">{children}</div>
    </div>
  );
}

type DropdownItemProps = {
  children: ReactNode;
  onClick?: () => void;
  active?: boolean;
  destructive?: boolean;
  className?: string;
  role?: "menuitem" | "option";
};

export function DropdownItem({
  children,
  onClick,
  active = false,
  destructive = false,
  className,
  role = "menuitem",
}: DropdownItemProps) {
  const { setOpen } = useDropdownContext();

  return (
    <button
      type="button"
      role={role}
      aria-selected={role === "option" ? active : undefined}
      onClick={() => {
        onClick?.();
        setOpen(false);
      }}
      className={cn(
        "flex w-full items-center gap-2.5 rounded-clad-md px-3 py-2.5 text-left text-sm font-medium transition-colors",
        active
          ? "bg-clad-accent-subtle text-clad-ink"
          : destructive
            ? "text-clad-error hover:bg-clad-error/5"
            : "text-clad-ink-muted hover:bg-clad-surface-2 hover:text-clad-ink",
        className,
      )}
    >
      {children}
    </button>
  );
}

type DropdownSeparatorProps = {
  className?: string;
};

export function DropdownSeparator({ className }: DropdownSeparatorProps) {
  return <div className={cn("border-t border-clad-border", className)} />;
}

export function DropdownHeader({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("border-b border-clad-border bg-clad-surface-2 px-4 py-3", className)}>
      {children}
    </div>
  );
}
