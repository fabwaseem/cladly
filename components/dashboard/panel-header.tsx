import { ArrowSquareOut } from "@phosphor-icons/react/dist/ssr";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { mockProfile } from "@/lib/dashboard/mock-data";

type PanelHeaderProps = {
  title: string;
  subtitle?: string;
  showLiveUrl?: boolean;
};

export function PanelHeader({
  title,
  subtitle,
  showLiveUrl = false,
}: PanelHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-clad-ink md:text-3xl">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-1 text-sm text-clad-ink-muted">{subtitle}</p>
        ) : null}
        {showLiveUrl ? (
          <p className="mt-2 flex flex-wrap items-center gap-2 font-mono text-xs text-clad-ink-muted">
            cladly.bio/{mockProfile.username}
            {mockProfile.published ? (
              <Badge variant="live" dot>
                Live
              </Badge>
            ) : (
              <Badge variant="draft">Draft</Badge>
            )}
          </p>
        ) : null}
      </div>

      {showLiveUrl ? (
        <Button size="sm" className="shrink-0">
          <ArrowSquareOut className="h-4 w-4" weight="duotone" />
          Open live page
        </Button>
      ) : null}
    </div>
  );
}
