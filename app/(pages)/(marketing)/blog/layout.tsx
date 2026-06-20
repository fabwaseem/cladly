import type { Metadata } from "next";

import { buildBlogIndexMetadata } from "@/lib/blog/metadata";

export const revalidate = 3600;

export const metadata: Metadata = buildBlogIndexMetadata();

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
