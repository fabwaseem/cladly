import { cn } from "@/lib/utils";

type FormFieldProps = {
  label: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
  htmlFor?: string;
};

export function FormField({ label, error, children, className, htmlFor }: FormFieldProps) {
  return (
    <div className={cn("cinema-auth-field", className)}>
      <label className="cinema-auth-field__label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {error ? <p className="cinema-auth-field__error">{error}</p> : null}
    </div>
  );
}
