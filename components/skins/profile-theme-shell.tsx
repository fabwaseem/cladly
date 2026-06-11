import { getProfileFont } from "@/lib/fonts/profile-fonts";
import { cn } from "@/lib/utils";

type ProfileThemeShellProps = {
  fontId: string | null | undefined;
  children: React.ReactNode;
  className?: string;
};

/** Applies the selected Google Font to a public profile skin tree. */
export function ProfileThemeShell({
  fontId,
  children,
  className,
}: ProfileThemeShellProps) {
  const font = getProfileFont(fontId);

  return (
    <div className={cn("profile-skin-root", font.className, className)}>
      {children}
    </div>
  );
}
