import Link from "next/link";

import { Button } from "@/components/ui/button";

type BioDraftBannerProps = {
  username?: string;
};

export function BioDraftBanner(_props: BioDraftBannerProps) {
  return (
    <div className="fixed inset-x-0 top-0 z-50 border-b border-amber-200/80 bg-amber-50/95 px-4 py-3 text-center text-sm text-amber-950 backdrop-blur-sm">
      <span className="font-medium">Draft preview</span>
      <span className="mx-2 text-amber-800/70">·</span>
      <span>Only you can see this page until you publish it.</span>
      <Button variant="secondary" size="sm" className="ml-3" asChild>
        <Link href="/dashboard?tab=settings">Publish in settings</Link>
      </Button>
    </div>
  );
}
