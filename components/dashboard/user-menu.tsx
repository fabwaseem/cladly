"use client";

import { CaretDown, Gear, SignOut, User } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";

import { Avatar } from "@/components/ui/avatar";
import {
  Dropdown,
  DropdownContent,
  DropdownGroup,
  DropdownHeader,
  DropdownItem,
  DropdownSeparator,
  DropdownTrigger,
} from "@/components/ui/dropdown";
import { signOut } from "@/lib/auth-client";
import { dashboardRoutes } from "@/lib/dashboard/nav";
import { useAuth } from "@/lib/hooks/use-auth";
import { cn } from "@/lib/utils";

export function UserMenu() {
  const router = useRouter();
  const { user, isPending } = useAuth();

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
    <Dropdown id="user-menu-dropdown">
      <DropdownTrigger
        hasPopup="menu"
        className={cn(
          "group flex items-center gap-2 rounded-full border border-clad-border bg-clad-surface py-1 pl-1 pr-2.5 transition-colors hover:border-clad-accent/25 hover:bg-clad-surface-2 aria-expanded:border-clad-accent/30 aria-expanded:bg-clad-surface-2",
        )}
      >
        <Avatar name={user.name} image={user.image} size="sm" />
        <span className="hidden max-w-[7rem] truncate text-sm font-medium text-clad-ink sm:inline">
          {user.name}
        </span>
        <CaretDown
          className="h-3.5 w-3.5 text-clad-ink-muted transition-transform group-aria-expanded:rotate-180"
          weight="bold"
        />
      </DropdownTrigger>

      <DropdownContent align="end" portal="body" className="w-64">
        <DropdownHeader>
          <div className="flex items-center gap-3">
            <Avatar name={user.name} image={user.image} size="md" />
            <div className="min-w-0">
              <p className="truncate font-medium text-clad-ink">{user.name}</p>
              <p className="truncate text-xs text-clad-ink-muted">{user.email}</p>
            </div>
          </div>
        </DropdownHeader>

        <DropdownGroup>
          <DropdownItem onClick={() => router.push(dashboardRoutes.mylink)}>
            <User className="h-4 w-4" weight="duotone" />
            Your page
          </DropdownItem>
          <DropdownItem onClick={() => router.push(dashboardRoutes.settings)}>
            <Gear className="h-4 w-4" weight="duotone" />
            Settings
          </DropdownItem>
        </DropdownGroup>

        <DropdownSeparator />
        <DropdownGroup>
          <DropdownItem destructive onClick={handleSignOut}>
            <SignOut className="h-4 w-4" weight="duotone" />
            Log out
          </DropdownItem>
        </DropdownGroup>
      </DropdownContent>
    </Dropdown>
  );
}
