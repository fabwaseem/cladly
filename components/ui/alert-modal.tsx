"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import * as React from "react";

import { buttonVariants } from "@/components/ui/button";
import { ModalOverlay, ModalPortal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";

const AlertModal = DialogPrimitive.Root;
const AlertModalTrigger = DialogPrimitive.Trigger;

const AlertModalContent = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({ className, ...props }, ref) => (
  <ModalPortal>
    <ModalOverlay />
    <DialogPrimitive.Content
      ref={ref}
      role="alertdialog"
      className={cn(
        "fixed left-1/2 top-1/2 z-[51] grid w-full max-w-md -translate-x-1/2 -translate-y-1/2 gap-4 rounded-clad-lg border border-clad-border-strong bg-clad-surface p-6 shadow-[0_20px_60px_rgba(18,16,14,0.22)] duration-200 scrollbar-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
        className,
      )}
      {...props}
    />
  </ModalPortal>
));
AlertModalContent.displayName = "AlertModalContent";

function AlertModalHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("flex flex-col gap-2 text-left", className)} {...props} />
  );
}

function AlertModalFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  );
}

const AlertModalTitle = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn("font-display text-xl font-bold tracking-tight text-clad-ink", className)}
    {...props}
  />
));
AlertModalTitle.displayName = "AlertModalTitle";

const AlertModalDescription = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn("text-sm leading-relaxed text-clad-ink-muted", className)}
    {...props}
  />
));
AlertModalDescription.displayName = "AlertModalDescription";

const AlertModalCancel = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Close>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Close>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Close
    ref={ref}
    className={cn(buttonVariants({ variant: "secondary", size: "sm" }), className)}
    {...props}
  />
));
AlertModalCancel.displayName = "AlertModalCancel";

const AlertModalAction = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    destructive?: boolean;
  }
>(({ className, destructive = false, ...props }, ref) => (
  <button
    ref={ref}
    type="button"
    className={cn(
      buttonVariants({ variant: destructive ? "ghost" : "primary", size: "sm" }),
      destructive &&
        "bg-clad-error text-white shadow-[0_4px_16px_rgba(201,52,52,0.35)] hover:bg-clad-error/90 hover:text-white",
      className,
    )}
    {...props}
  />
));
AlertModalAction.displayName = "AlertModalAction";

export {
  AlertModal,
  AlertModalAction,
  AlertModalCancel,
  AlertModalContent,
  AlertModalDescription,
  AlertModalFooter,
  AlertModalHeader,
  AlertModalTitle,
  AlertModalTrigger,
};
