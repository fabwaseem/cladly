import { ImageResponse } from "next/og";

import { BlogIndexOgContent } from "@/lib/og/blog-og";
import { OG_SIZE } from "@/lib/og/brand";

export const runtime = "nodejs";

export async function GET() {
  return new ImageResponse(
    (
      <BlogIndexOgContent
        title="Link in Bio Tips & Guides"
        description="Expert guides on link-in-bio tools, Instagram bio links, audience growth, and conversion tips for anyone building their presence online."
      />
    ),
    {
      ...OG_SIZE,
      headers: {
        "Cache-Control": "public, max-age=3600, s-maxage=86400",
      },
    },
  );
}
