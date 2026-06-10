import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { mockLinks, mockProfile } from "@/lib/dashboard/mock-data";
import { cn } from "@/lib/utils";

type PhonePreviewProps = {
  className?: string;
  compact?: boolean;
};

export function PhonePreview({ className, compact = false }: PhonePreviewProps) {
  const activeLinks = mockLinks.filter((link) => link.enabled);

  return (
    <div className={cn("mx-auto w-full", compact ? "max-w-[220px]" : "max-w-[260px]", className)}>
      <div className="rounded-[28px] border border-clad-border bg-clad-surface-2 p-3 shadow-[0_8px_32px_var(--clad-shadow-layer)]">
        <div className="flex min-h-[360px] flex-col rounded-[20px] border border-clad-border bg-clad-surface px-4 py-7">
          <div className="mb-1 flex justify-center">
            <Avatar
              name={mockProfile.displayName}
              size="lg"
              className="border-2 bg-gradient-to-br from-clad-accent-subtle to-clad-surface-2"
            />
          </div>

          <p className="text-center font-display text-base font-bold text-clad-ink">
            {mockProfile.displayName}
          </p>
          <p className="mt-1 text-center text-xs leading-relaxed text-clad-ink-muted">
            {mockProfile.bio}
          </p>

          <div className="mt-4 flex justify-center">
            <Badge variant="neutral" className="text-[10px]">
              {mockProfile.skinName}
            </Badge>
          </div>

          <div className="mt-5 flex flex-1 flex-col gap-2.5">
            {activeLinks.map((link) => (
              <div
                key={link.id}
                className="rounded-clad-md border border-clad-border bg-clad-surface-2 px-3 py-3 text-center text-sm font-medium text-clad-ink"
              >
                {link.title}
              </div>
            ))}
          </div>

          <p className="mt-4 text-center font-mono text-[10px] text-clad-ink-muted">
            made with cladly
          </p>
        </div>
      </div>
    </div>
  );
}
