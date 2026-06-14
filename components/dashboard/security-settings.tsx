"use client";

import { CircleNotch, GoogleLogo } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { ChangePasswordModal } from "@/components/dashboard/change-password-modal";
import { Button } from "@/components/ui/button";
import {
  AlertModal,
  AlertModalAction,
  AlertModalCancel,
  AlertModalContent,
  AlertModalDescription,
  AlertModalFooter,
  AlertModalHeader,
  AlertModalTitle,
} from "@/components/ui/alert-modal";
import { PasswordInput } from "@/components/ui/password-input";
import { authClient } from "@/lib/auth-client";
import { useAuthMethods } from "@/lib/hooks/use-auth-methods";
import { toast } from "@/lib/toast";

export function SecuritySettings() {
  const router = useRouter();
  const { data: authMethods, isPending } = useAuthMethods();
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDeleteAccount() {
    if (authMethods?.hasPassword && !deletePassword.trim()) {
      toast.error("Enter your password to confirm deletion.");
      return;
    }

    setIsDeleting(true);

    try {
      const response = await fetch("/api/account/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          authMethods?.hasPassword ? { password: deletePassword } : {},
        ),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "Unable to delete account.");
      }

      await authClient.signOut();
      toast.success("Your account has been deactivated.");
      router.push("/");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to delete account.");
    } finally {
      setIsDeleting(false);
    }
  }

  function handleDeleteOpenChange(open: boolean) {
    setDeleteOpen(open);
    if (!open) setDeletePassword("");
  }

  return (
    <>
      <div className="space-y-3">
        {isPending ? (
          <div className="flex h-11 items-center justify-center rounded-clad-full border border-clad-border bg-clad-surface-2">
            <CircleNotch className="size-4 animate-spin text-clad-ink-muted" />
          </div>
        ) : authMethods?.hasPassword ? (
          <Button
            variant="secondary"
            className="w-full justify-start"
            onClick={() => setChangePasswordOpen(true)}
          >
            Change password
          </Button>
        ) : authMethods?.googleOnly ? (
          <div className="flex w-full items-center gap-2 rounded-clad-full border border-clad-border bg-clad-surface-2 px-4 py-3 text-sm text-clad-ink-muted">
            <GoogleLogo className="size-5 shrink-0" weight="duotone" />
            Logged in with Google
          </div>
        ) : null}

        <Button
          variant="ghost"
          className="w-full justify-start text-clad-error hover:bg-clad-error/10 hover:text-clad-error"
          onClick={() => setDeleteOpen(true)}
        >
          Delete account
        </Button>
      </div>

      <ChangePasswordModal
        open={changePasswordOpen}
        onOpenChange={setChangePasswordOpen}
      />

      <AlertModal open={deleteOpen} onOpenChange={handleDeleteOpenChange}>
        <AlertModalContent>
          <AlertModalHeader>
            <AlertModalTitle>Delete your account?</AlertModalTitle>
            <AlertModalDescription asChild>
              <div className="space-y-3">
                <p>
                  Your account will be deactivated and your pages unpublished.
                  You can sign up again with the same email to restore everything.
                </p>
                <ul className="list-disc space-y-1 pl-5">
                  <li>Pages are unpublished but not removed</li>
                  <li>Blocks, analytics, and settings are kept</li>
                  <li>Active subscriptions are cancelled</li>
                </ul>
              </div>
            </AlertModalDescription>
          </AlertModalHeader>

          {authMethods?.hasPassword ? (
            <div className="space-y-2">
              <label
                htmlFor="delete-account-password"
                className="text-sm font-medium text-clad-ink"
              >
                Confirm with your password
              </label>
              <PasswordInput
                id="delete-account-password"
                autoComplete="current-password"
                value={deletePassword}
                onChange={(event) => setDeletePassword(event.target.value)}
                placeholder="Your password"
              />
            </div>
          ) : null}

          <AlertModalFooter>
            <AlertModalCancel disabled={isDeleting}>Cancel</AlertModalCancel>
            <AlertModalAction
              destructive
              disabled={isDeleting}
              onClick={() => void handleDeleteAccount()}
            >
              {isDeleting ? (
                <CircleNotch className="size-4 animate-spin" />
              ) : (
                "Delete account"
              )}
            </AlertModalAction>
          </AlertModalFooter>
        </AlertModalContent>
      </AlertModal>
    </>
  );
}
