import { cn } from "@/lib/utils";

type AuthAlertProps = {
  variant: "error" | "success";
  children: React.ReactNode;
  className?: string;
};

export function AuthAlert({ variant, children, className }: AuthAlertProps) {
  return (
    <p
      role={variant === "error" ? "alert" : "status"}
      className={cn("cinema-auth-alert", `cinema-auth-alert--${variant}`, className)}
    >
      {children}
    </p>
  );
}
