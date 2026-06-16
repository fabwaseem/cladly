import { Avatar, getInitials } from "@/components/ui/avatar";
import type { BioProfile } from "@/lib/skins/types";
import { cn } from "@/lib/utils";

type SkinProfileAvatarProps = {
  profile: BioProfile;
  className?: string;
};

export function SkinProfileAvatar({ profile, className }: SkinProfileAvatarProps) {
  return (
    <Avatar
      name={profile.displayName}
      image={profile.avatarUrl}
      size="lg"
      className={cn(
        "skin-profile-avatar h-20 w-20 border-2 border-[var(--skin-border)] text-2xl shadow-[0_8px_32px_var(--skin-shadow)]",
        className,
      )}
    />
  );
}

type SkinProfileAvatarFaceProps = {
  profile: BioProfile;
  className?: string;
  imageClassName?: string;
};

/** For skins with custom avatar chrome — image or initials inside existing markup. */
export function SkinProfileAvatarFace({
  profile,
  className,
  imageClassName,
}: SkinProfileAvatarFaceProps) {
  if (profile.avatarUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={profile.avatarUrl}
        alt={profile.displayName}
        className={cn("h-full w-full object-cover", imageClassName, className)}
      />
    );
  }

  return (
    <span className={className}>{getInitials(profile.displayName)}</span>
  );
}
