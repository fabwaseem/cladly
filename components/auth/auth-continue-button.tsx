import { CircleNotch } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

type AuthContinueButtonProps = {
  children: React.ReactNode;
  type?: "button" | "submit";
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
  className?: string;
};

export function AuthContinueButton({
  children,
  type = "submit",
  disabled,
  loading,
  onClick,
  className,
}: AuthContinueButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={cn("cinema-hero-claim__btn", "auth-accent-btn", className)}
    >
      {loading ? <CircleNotch className="size-5 animate-spin" weight="bold" /> : children}
    </button>
  );
}
