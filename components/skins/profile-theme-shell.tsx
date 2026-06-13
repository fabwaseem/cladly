import { extractFontFamilyName } from "@/lib/skins/font-loader";
import { cn } from "@/lib/utils";

type ProfileThemeShellProps = {
  fontDisplay?: string;
  fontBody?: string;
  children: React.ReactNode;
  className?: string;
};

/** Applies resolved skin typography fonts to a public profile skin tree. */
export function ProfileThemeShell({
  fontDisplay,
  fontBody,
  children,
  className,
}: ProfileThemeShellProps) {
  const displayFamily = fontDisplay
    ? extractFontFamilyName(fontDisplay) ?? fontDisplay
    : undefined;
  const bodyFamily = fontBody
    ? extractFontFamilyName(fontBody) ?? fontBody
    : displayFamily;

  const families = [displayFamily, bodyFamily]
    .filter((value, index, array): value is string => {
      return Boolean(value) && array.indexOf(value) === index;
    })
    .map((family) => family.replace(/ /g, "+"));

  return (
    <>
      {families.map((family) => (
        <link
          key={family}
          rel="stylesheet"
          href={`https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@300;400;500;600;700;800&display=swap`}
        />
      ))}
      <div
        className={cn("profile-skin-root", className)}
        style={bodyFamily ? { fontFamily: `'${bodyFamily.split(",")[0]?.trim() ?? bodyFamily}', sans-serif` } : undefined}
      >
        {children}
      </div>
    </>
  );
}
