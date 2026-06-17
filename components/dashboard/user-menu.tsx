"use client";

import { CaretDown, Gear, SignOut, Sparkle, User } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuHeader,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOut } from "@/lib/auth-client";
import { dashboardRoutes } from "@/lib/dashboard/nav";
import { useBuyCreditPack } from "@/lib/hooks/use-buy-credit-pack";
import { useAuth } from "@/lib/hooks/use-auth";
import { usePlan } from "@/lib/hooks/use-plan";
import { cn } from "@/lib/utils";

export function UserMenu() {
  const router = useRouter();
  const { user, isPending } = useAuth();
  const {
    aiEnabled,
    aiCredits,
    billingEnabled,
    isPending: planPending,
    status,
  } = usePlan();
  const { purchaseCreditPack, buyingCredits } = useBuyCreditPack();

  const creditPackAvailable = status?.creditPackAvailable ?? false;
  const canBuyCredits = billingEnabled && creditPackAvailable;

  async function handleSignOut() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  if (isPending) {
    return <div className="h-9 w-9 rounded-full bg-clad-surface-2" aria-hidden />;
  }

  if (!user) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          "group flex items-center gap-2 rounded-full border border-clad-border bg-clad-surface py-1 pl-1 pr-2.5 transition-colors outline-none",
          "hover:border-clad-accent/25 hover:bg-clad-surface-2 data-[state=open]:border-clad-accent/30 data-[state=open]:bg-clad-surface-2",
        )}
      >
        <Avatar name={user.name} image={user.image} size="sm" />
        <span className="hidden max-w-[7rem] truncate text-sm font-medium text-clad-ink sm:inline">
          {user.name}
        </span>
        <CaretDown
          className="h-3.5 w-3.5 text-clad-ink-muted transition-transform group-data-[state=open]:rotate-180"
          weight="bold"
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuHeader>
          <div className="flex items-center gap-3">
            <Avatar name={user.name} image={user.image} size="md" />
            <div className="min-w-0">
              <p className="truncate font-medium text-clad-ink">{user.name}</p>
              <p className="truncate text-xs text-clad-ink-muted">{user.email}</p>
            </div>
          </div>
        </DropdownMenuHeader>

        {aiEnabled ? (
          <>
            <div className="px-3 py-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm text-clad-ink">
                  <Sparkle className="h-4 w-4 text-clad-accent" weight="duotone" />
                  <span className="font-medium">Cladly credits</span>
                </div>
                <span className="font-mono text-sm font-semibold tabular-nums text-clad-ink">
                  {planPending
                    ? "—"
                    : `${aiCredits.remaining} / ${aiCredits.allowance}`}
                </span>
              </div>
              {canBuyCredits ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="mt-2.5 w-full"
                  disabled={buyingCredits || planPending}
                  onClick={() => void purchaseCreditPack()}
                >
                  Buy more credits
                </Button>
              ) : billingEnabled ? (
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-2.5 w-full"
                  onClick={() => router.push(dashboardRoutes.billing)}
                >
                  View billing
                </Button>
              ) : null}
            </div>
            <DropdownMenuSeparator />
          </>
        ) : null}

        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => router.push(dashboardRoutes.mylink)}>
            <User className="h-4 w-4" weight="duotone" />
            Your page
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => router.push(dashboardRoutes.settings)}>
            <Gear className="h-4 w-4" weight="duotone" />
            Settings
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem destructive onClick={() => void handleSignOut()}>
            <SignOut className="h-4 w-4" weight="duotone" />
            Log out
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
