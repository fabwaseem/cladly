"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";

import { transitions } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Used by modals to allow interaction with portaled dropdown panels. */
export const DROPDOWN_PANEL_ATTR = "data-dropdown-panel";

type DropdownAlign = "start" | "end";

type DropdownPosition = {
  top: number;
  left?: number;
  right?: number;
  minWidth?: number;
  strategy: "fixed" | "absolute";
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

function resolvePortalContainer(
  trigger: HTMLElement | null,
  portal: "auto" | "body",
): HTMLElement {
  if (portal === "body") return document.body;
  const dialog = trigger?.closest("[role='dialog']");
  return dialog instanceof HTMLElement ? dialog : document.body;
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
  /** auto portals into open dialogs (clickable + overlay); body always uses document.body */
  portal?: "auto" | "body";
};

export function DropdownContent({
  children,
  align = "end",
  matchTriggerWidth = false,
  className,
  role = "menu",
  portal = "auto",
}: DropdownContentProps) {
  const { open, setOpen, dropdownId, triggerRef } = useDropdownContext();
  const [mounted, setMounted] = useState(false);
  const [position, setPosition] = useState<DropdownPosition>({
    top: 0,
    strategy: "fixed",
  });
  const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(null);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const triggerRect = trigger.getBoundingClientRect();
    const container = resolvePortalContainer(trigger, portal);
    setPortalContainer(container);

    if (container !== document.body) {
      const containerRect = container.getBoundingClientRect();
      setPosition({
        strategy: "absolute",
        top: triggerRect.bottom - containerRect.top + container.scrollTop + 8,
        left:
          align === "start" ? triggerRect.left - containerRect.left : undefined,
        right:
          align === "end"
            ? containerRect.right - triggerRect.right
            : undefined,
        minWidth: matchTriggerWidth ? triggerRect.width : undefined,
      });
      return;
    }

    setPosition({
      strategy: "fixed",
      top: triggerRect.bottom + 8,
      left: align === "start" ? Math.max(16, triggerRect.left) : undefined,
      right:
        align === "end"
          ? Math.max(16, window.innerWidth - triggerRect.right)
          : undefined,
      minWidth: matchTriggerWidth ? triggerRect.width : undefined,
    });
  }, [align, matchTriggerWidth, portal, triggerRef]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useLayoutEffect(() => {
    if (open) updatePosition();
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node;
      const panel = document.getElementById(dropdownId);
      if (
        !triggerRef.current?.contains(target) &&
        !panel?.contains(target)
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

      const trigger = triggerRef.current;
      if (trigger && target instanceof Node) {
        let node: Node | null = trigger;
        while (node) {
          if (node === target) {
            updatePosition();
            return;
          }
          node = node.parentNode;
        }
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

  if (!mounted || !open) return null;

  const target = portalContainer ?? document.body;

  const panel = (
    <motion.div
      id={dropdownId}
      role={role}
      {...{ [DROPDOWN_PANEL_ATTR]: "" }}
      initial={{ opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.98 }}
      transition={transitions.subtle}
      onWheel={(event) => event.stopPropagation()}
      onTouchMove={(event) => event.stopPropagation()}
      style={{
        position: position.strategy,
        top: position.top,
        left: position.left,
        right: position.right,
        minWidth: position.minWidth,
        zIndex: 250,
      }}
      className={cn(
        "overscroll-y-contain rounded-clad-lg border border-clad-border-strong bg-clad-surface shadow-[0_20px_60px_rgba(18,16,14,0.18)]",
        className,
      )}
    >
      {children}
    </motion.div>
  );

  return createPortal(<AnimatePresence>{panel}</AnimatePresence>, target);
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
        "flex w-full cursor-pointer items-center gap-2.5 rounded-clad-md px-3 py-2.5 text-left text-sm font-medium transition-colors",
        active
          ? "bg-clad-accent-subtle text-clad-ink"
          : destructive
            ? "text-clad-error hover:bg-clad-error/5"
            : "text-clad-ink hover:bg-clad-surface-2",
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
