"use client";

import {
  ArrowLeft,
  CircleNotch,
  EnvelopeSimple,
  Prohibit,
  ShieldCheck,
  SignIn,
  Trash,
  UserSwitch,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { UserStatusBadge } from "@/components/admin/users/user-status-badge";
import { SuspendUserModal } from "@/components/admin/users/suspend-user-modal";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import {
  impersonateAdminUser,
  runAdminUserAction,
} from "@/lib/api/admin-users-client";
import { useAdminUser } from "@/lib/hooks/use-admin-users";
import { formatShortDate } from "@/lib/format/date";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "pages", label: "Bio pages" },
  { id: "billing", label: "Billing" },
  { id: "activity", label: "Activity" },
  { id: "sessions", label: "Login history" },
  { id: "support", label: "Support" },
] as const;

type TabId = (typeof TABS)[number]["id"];

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 border-b border-clad-border/70 py-3 last:border-0 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-sm text-clad-ink-muted">{label}</span>
      <span className="text-sm font-medium text-clad-ink">{value}</span>
    </div>
  );
}

export function UserDetailView({ userId }: { userId: string }) {
  const router = useRouter();
  const { data: user, isPending, refetch } = useAdminUser(userId);
  const [tab, setTab] = useState<TabId>("overview");
  const [acting, setActing] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [transferTargetId, setTransferTargetId] = useState("");
  const [creditAmount, setCreditAmount] = useState("");
  const [suspendOpen, setSuspendOpen] = useState(false);

  async function impersonate() {
    setActing(true);
    try {
      await impersonateAdminUser(userId);
      toast.success("Impersonating user...");
      window.location.href = "/dashboard";
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Impersonation failed.");
    } finally {
      setActing(false);
    }
  }

  async function suspendUser(payload: {
    banExpiresIn: number;
    banReason?: string;
  }) {
    setActing(true);
    try {
      await runAdminUserAction(userId, "suspend", payload);
      toast.success("User suspended.");
      void refetch();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Action failed.");
      throw error;
    } finally {
      setActing(false);
    }
  }

  async function adjustCredits(delta: number) {
    const amount = Math.abs(Math.trunc(delta));
    if (amount <= 0) {
      toast.error("Enter a valid credit amount.");
      return;
    }

    const label = delta > 0 ? "add" : "remove";
    if (
      !window.confirm(
        `${delta > 0 ? "Add" : "Remove"} ${amount} Cladly credit${amount === 1 ? "" : "s"} for ${user?.name ?? "this user"}?`,
      )
    ) {
      return;
    }

    setActing(true);
    try {
      await runAdminUserAction(userId, "adjust_ai_credits", { creditDelta: delta });
      toast.success(`Credits ${label === "add" ? "added" : "removed"}.`);
      setCreditAmount("");
      void refetch();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Action failed.");
    } finally {
      setActing(false);
    }
  }

  async function act(
    action: Parameters<typeof runAdminUserAction>[1],
    payload?: Parameters<typeof runAdminUserAction>[2],
  ) {
    setActing(true);
    try {
      await runAdminUserAction(userId, action, payload);
      if (action === "delete") {
        toast.success("User deactivated.");
        router.push("/admin/users");
        return;
      }
      toast.success("Action completed.");
      void refetch();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Action failed.");
    } finally {
      setActing(false);
    }
  }

  if (isPending) {
    return (
      <div className="flex min-h-48 items-center justify-center text-clad-ink-muted">
        <CircleNotch className="size-6 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="rounded-clad-lg border border-clad-error/20 bg-clad-error/5 p-6 text-sm text-clad-error">
        User not found.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <Link
            href="/admin/users"
            className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-clad-ink-muted hover:text-clad-accent"
          >
            <ArrowLeft className="size-4" />
            All users
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl font-bold tracking-tight text-clad-ink">
              {user.name}
            </h1>
            <UserStatusBadge
              status={user.status}
              emailVerified={user.emailVerified}
              role={user.role}
            />
          </div>
          <p className="mt-1 text-sm text-clad-ink-muted">{user.email}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {!user.emailVerified ? (
            <Button
              size="sm"
              variant="secondary"
              disabled={acting}
              onClick={() => void act("verify")}
            >
              <ShieldCheck className="size-4" />
              Verify
            </Button>
          ) : null}
          {user.status === "banned" ? (
            <Button
              size="sm"
              variant="secondary"
              disabled={acting}
              onClick={() => void act("unban")}
            >
              Unban
            </Button>
          ) : user.status !== "deleted" ? (
            <>
              <Button
                size="sm"
                variant="secondary"
                disabled={acting}
                onClick={() => setSuspendOpen(true)}
              >
                <Prohibit className="size-4" />
                Suspend
              </Button>
              <Button
                size="sm"
                variant="secondary"
                disabled={acting}
                onClick={() => void act("ban", { banReason: "Banned by admin" })}
              >
                Ban
              </Button>
            </>
          ) : null}
          {user.status !== "deleted" ? (
          <Button
            size="sm"
            variant="secondary"
            disabled={acting}
            onClick={() => void impersonate()}
          >
            <UserSwitch className="size-4" />
            Impersonate
          </Button>
          ) : null}
          {user.status !== "deleted" ? (
          <Button
            size="sm"
            variant="ghost"
            disabled={acting}
            className="text-clad-error hover:bg-clad-error/10"
            onClick={() => {
              if (
                window.confirm(
                  "Soft-delete this user? Their pages will be unpublished but data is kept.",
                )
              ) {
                void act("delete");
              }
            }}
          >
            <Trash className="size-4" />
            Delete
          </Button>
          ) : null}
        </div>
      </div>

      <div className="flex gap-1 overflow-x-auto rounded-clad-full border border-clad-border-strong bg-clad-surface p-1">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              "shrink-0 rounded-clad-full px-4 py-2 text-sm font-semibold transition-colors",
              tab === item.id
                ? "bg-clad-accent text-white"
                : "text-clad-ink-muted hover:text-clad-ink",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
        <Card className="p-6">
          {tab === "overview" ? (
            <div>
              <h2 className="mb-2 font-display text-lg font-bold">Personal info</h2>
              <InfoRow label="User ID" value={user.id} />
              <InfoRow label="Role" value={user.role} />
              <InfoRow label="Plan" value={user.plan} />
              <InfoRow
                label="Email verified"
                value={user.emailVerified ? "Yes" : "No"}
              />
              <InfoRow
                label="Auth providers"
                value={user.providers.join(", ") || "—"}
              />
              <InfoRow label="Last login IP" value={user.lastLoginIp ?? "—"} />
              <InfoRow label="Status" value={user.status} />
              <InfoRow label="Joined" value={formatShortDate(user.createdAt)} />
              <InfoRow label="Updated" value={formatShortDate(user.updatedAt)} />
              {user.deletedAt ? (
                <InfoRow
                  label="Deleted at"
                  value={formatShortDate(user.deletedAt)}
                />
              ) : null}
              {user.status === "banned" ? (
                <>
                  <InfoRow label="Banned at" value={user.bannedAt ? formatShortDate(user.bannedAt) : "—"} />
                  <InfoRow label="Ban reason" value={user.banReason ?? "—"} />
                  <InfoRow
                    label="Restriction ends"
                    value={
                      user.banExpires
                        ? formatShortDate(user.banExpires)
                        : "Permanent (ban)"
                    }
                  />
                </>
              ) : null}
            </div>
          ) : null}

          {tab === "pages" ? (
            <div className="space-y-3">
              <h2 className="font-display text-lg font-bold">Bio pages</h2>
              {user.profiles.length === 0 ? (
                <p className="text-sm text-clad-ink-muted">No pages yet.</p>
              ) : (
                user.profiles.map((profile) => (
                  <div
                    key={profile.id}
                    className="flex items-center justify-between rounded-clad-md border border-clad-border px-4 py-3"
                  >
                    <div>
                      <p className="font-medium text-clad-ink">
                        @{profile.username}
                      </p>
                      <p className="text-xs text-clad-ink-muted">
                        {profile.displayName ?? "No display name"} ·{" "}
                        {profile.views.toLocaleString()} views
                      </p>
                    </div>
                    <span className="text-xs font-semibold uppercase text-clad-ink-muted">
                      {profile.published ? "Live" : "Draft"}
                    </span>
                  </div>
                ))
              )}
            </div>
          ) : null}

          {tab === "billing" ? (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold">Billing history</h2>
              <InfoRow
                label="Paddle customer"
                value={user.paddleCustomerId ?? "—"}
              />
              {user.aiCredits ? (
                <>
                  <InfoRow
                    label="Cladly credits remaining"
                    value={`${user.aiCredits.remaining.toLocaleString()} / ${user.aiCredits.allowance.toLocaleString()}`}
                  />
                  <InfoRow
                    label="Cladly credits used"
                    value={user.aiCredits.used.toLocaleString()}
                  />
                  <InfoRow
                    label="Purchased credits"
                    value={user.aiCredits.purchased.toLocaleString()}
                  />
                </>
              ) : null}
              {user.aiUsage ? (
                <div className="rounded-clad-md border border-clad-border px-4 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold text-clad-ink">AI API usage</h3>
                    <Link
                      href="/admin/ai-usage"
                      className="text-xs font-medium text-clad-accent hover:underline"
                    >
                      View all
                    </Link>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <InfoRow
                      label="Total requests"
                      value={user.aiUsage.totalRequests.toLocaleString()}
                    />
                    <InfoRow
                      label="Est. API cost"
                      value={`$${user.aiUsage.totalCostUsd.toFixed(4)}`}
                    />
                    <InfoRow
                      label="Tokens used"
                      value={user.aiUsage.totalTokens.toLocaleString()}
                    />
                    <InfoRow
                      label="Credits charged"
                      value={user.aiUsage.totalCredits.toLocaleString()}
                    />
                  </div>
                  {user.aiUsage.recentRequests.length > 0 ? (
                    <div className="mt-4 space-y-2 border-t border-clad-border/70 pt-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-clad-ink-muted">
                        Recent requests
                      </p>
                      {user.aiUsage.recentRequests.map((req) => (
                        <div
                          key={req.id}
                          className="flex items-center justify-between gap-3 text-xs"
                        >
                          <span className="text-clad-ink">
                            {req.feature} · {req.status}
                          </span>
                          <span className="text-clad-ink-muted">
                            {formatShortDate(req.createdAt)}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}
              {user.subscriptions.length === 0 ? (
                <p className="text-sm text-clad-ink-muted">No subscriptions.</p>
              ) : (
                user.subscriptions.map((sub) => (
                  <div
                    key={sub.id}
                    className="rounded-clad-md border border-clad-border px-4 py-3 text-sm"
                  >
                    <p className="font-medium capitalize text-clad-ink">
                      {sub.plan} · {sub.status}
                    </p>
                    <p className="mt-1 text-xs text-clad-ink-muted">
                      {formatShortDate(sub.currentPeriodStart)} –{" "}
                      {formatShortDate(sub.currentPeriodEnd)}
                      {sub.cancelAtPeriodEnd ? " · Cancels at period end" : ""}
                    </p>
                  </div>
                ))
              )}
            </div>
          ) : null}

          {tab === "activity" ? (
            <div className="space-y-3">
              <h2 className="font-display text-lg font-bold">Activity logs</h2>
              {user.activity.length === 0 ? (
                <p className="text-sm text-clad-ink-muted">No activity recorded.</p>
              ) : (
                user.activity.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-4 border-b border-clad-border/70 py-3 last:border-0"
                  >
                    <div>
                      <p className="text-sm font-medium text-clad-ink">{item.label}</p>
                      {item.detail ? (
                        <p className="text-xs text-clad-ink-muted">{item.detail}</p>
                      ) : null}
                    </div>
                    <span className="shrink-0 text-xs text-clad-ink-muted">
                      {formatShortDate(item.createdAt)}
                    </span>
                  </div>
                ))
              )}
            </div>
          ) : null}

          {tab === "sessions" ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">Login history</h2>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={acting}
                  onClick={() => void act("revoke_sessions")}
                >
                  Revoke all
                </Button>
              </div>
              {user.sessions.length === 0 ? (
                <p className="text-sm text-clad-ink-muted">No sessions.</p>
              ) : (
                user.sessions.map((session) => (
                  <div
                    key={session.id}
                    className="rounded-clad-md border border-clad-border px-4 py-3 text-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-clad-ink">
                        {session.ipAddress ?? "Unknown IP"}
                      </span>
                      <span
                        className={cn(
                          "text-xs font-semibold uppercase",
                          session.active ? "text-clad-success" : "text-clad-ink-muted",
                        )}
                      >
                        {session.active ? "Active" : "Expired"}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-clad-ink-muted">
                      {session.userAgent ?? "Unknown device"}
                    </p>
                    <p className="mt-1 text-xs text-clad-ink-muted">
                      {formatShortDate(session.createdAt)}
                    </p>
                  </div>
                ))
              )}
            </div>
          ) : null}

          {tab === "support" ? (
            <div className="rounded-clad-md border border-dashed border-clad-border-strong bg-clad-surface-2/40 p-8 text-center">
              <EnvelopeSimple className="mx-auto mb-2 size-8 text-clad-ink-muted" />
              <p className="font-medium text-clad-ink">Support tickets</p>
              <p className="mt-1 text-sm text-clad-ink-muted">
                Ticket tracking is not set up yet. Contact this user via bulk email
                from the users list.
              </p>
            </div>
          ) : null}
        </Card>

        <div className="space-y-4">
          <Card className="space-y-3 p-5">
            <h3 className="font-display text-base font-bold">Cladly credits</h3>
            <p className="text-xs text-clad-ink-muted">
              {user.aiCredits
                ? `${user.aiCredits.remaining.toLocaleString()} remaining of ${user.aiCredits.allowance.toLocaleString()} total`
                : "No credit balance yet."}
            </p>
            <Input
              type="number"
              min={1}
              step={1}
              placeholder="Amount"
              value={creditAmount}
              onChange={(e) => setCreditAmount(e.target.value)}
            />
            <div className="grid grid-cols-2 gap-2">
              <Button
                className="w-full"
                size="sm"
                disabled={acting || !creditAmount.trim()}
                onClick={() => {
                  const amount = Number.parseInt(creditAmount, 10);
                  if (!Number.isFinite(amount) || amount <= 0) {
                    toast.error("Enter a valid credit amount.");
                    return;
                  }
                  void adjustCredits(amount);
                }}
              >
                Add
              </Button>
              <Button
                className="w-full"
                size="sm"
                variant="secondary"
                disabled={acting || !creditAmount.trim()}
                onClick={() => {
                  const amount = Number.parseInt(creditAmount, 10);
                  if (!Number.isFinite(amount) || amount <= 0) {
                    toast.error("Enter a valid credit amount.");
                    return;
                  }
                  void adjustCredits(-amount);
                }}
              >
                Remove
              </Button>
            </div>
          </Card>

          <Card className="space-y-3 p-5">
            <h3 className="font-display text-base font-bold">Reset password</h3>
            <PasswordInput
              placeholder="New password (min 8 chars)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <Button
              className="w-full"
              size="sm"
              disabled={acting || newPassword.length < 8}
              onClick={() => void act("reset_password", { newPassword })}
            >
              Set password
            </Button>
          </Card>

          <Card className="space-y-3 p-5">
            <h3 className="font-display text-base font-bold">Transfer ownership</h3>
            <p className="text-xs text-clad-ink-muted">
              Move all bio pages to another user ID.
            </p>
            <Input
              placeholder="Target user ID"
              value={transferTargetId}
              onChange={(e) => setTransferTargetId(e.target.value)}
            />
            <Button
              className="w-full"
              size="sm"
              variant="secondary"
              disabled={acting || !transferTargetId.trim()}
              onClick={() =>
                void act("transfer", { targetUserId: transferTargetId.trim() })
              }
            >
              <SignIn className="size-4" />
              Transfer pages
            </Button>
          </Card>
        </div>
      </div>

      <SuspendUserModal
        open={suspendOpen}
        onOpenChange={setSuspendOpen}
        userName={user.name}
        loading={acting}
        onConfirm={suspendUser}
      />
    </div>
  );
}
