import { cn } from "@/lib/utils";

type FormFieldProps = {
  label: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
};

export function FormField({ label, error, children, className }: FormFieldProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <label className="text-sm font-medium text-clad-ink">{label}</label>
      {children}
      {error ? <p className="text-xs text-clad-error">{error}</p> : null}
    </div>
  );
}
