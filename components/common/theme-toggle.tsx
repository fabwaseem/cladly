"use client";

import { Moon, Sun } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { useUiStore } from "@/stores/ui-store";

export function ThemeToggle() {
  const { theme, toggleTheme } = useUiStore();

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      aria-label="Toggle theme"
    >
      {theme === "light" ? (
        <Moon className="h-5 w-5" weight="duotone" />
      ) : (
        <Sun className="h-5 w-5" weight="duotone" />
      )}
    </Button>
  );
}
