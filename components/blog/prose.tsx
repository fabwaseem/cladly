import { cn } from "@/lib/utils";

type BlogProseProps = {
  children: React.ReactNode;
  className?: string;
};

export function BlogProse({ children, className }: BlogProseProps) {
  return (
    <div
      className={cn(
        "blog-prose space-y-4 rounded-clad-lg border border-clad-border bg-clad-surface p-6 text-base leading-relaxed text-clad-ink-muted shadow-[0_2px_0_var(--clad-shadow-layer)] md:p-8",
        "[&_h2]:scroll-mt-28 [&_h2]:border-b [&_h2]:border-clad-border [&_h2]:pb-3 [&_h2]:pt-8 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-clad-ink [&_h2]:first:pt-0",
        "[&_h3]:scroll-mt-28 [&_h3]:pt-6 [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-clad-ink",
        "[&_p]:leading-relaxed",
        "[&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5",
        "[&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-5",
        "[&_li]:leading-relaxed",
        "[&_blockquote]:rounded-clad-md [&_blockquote]:border [&_blockquote]:border-clad-border [&_blockquote]:bg-clad-surface-2 [&_blockquote]:px-5 [&_blockquote]:py-4 [&_blockquote]:not-italic [&_blockquote]:text-clad-ink",
        "[&_code]:rounded-clad-sm [&_code]:bg-clad-surface-2 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-sm [&_code]:text-clad-ink",
        "[&_strong]:font-semibold [&_strong]:text-clad-ink",
        "[&_img]:my-6 [&_img]:w-full [&_img]:rounded-clad-md [&_img]:border [&_img]:border-clad-border",
        className,
      )}
    >
      {children}
    </div>
  );
}
