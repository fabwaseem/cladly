import { ImageResponse } from "next/og";

import { siteConfig } from "@/lib/seo/site";

export const alt = `${siteConfig.name} — ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          backgroundColor: "#12100e",
          backgroundImage:
            "radial-gradient(circle at 80% 20%, rgba(123, 114, 255, 0.35) 0%, transparent 55%), radial-gradient(circle at 10% 90%, rgba(224, 160, 102, 0.25) 0%, transparent 50%)",
          color: "#f2ede6",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 72,
              height: 72,
              borderRadius: 20,
              backgroundColor: "#7b72ff",
              color: "#ffffff",
              fontSize: 44,
              fontWeight: 800,
            }}
          >
            C
          </div>
          <div style={{ fontSize: 44, fontWeight: 700 }}>
            {siteConfig.name.toLowerCase()}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              fontSize: 76,
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: -2,
              maxWidth: 900,
            }}
          >
            {siteConfig.tagline}
          </div>
          <div
            style={{
              fontSize: 32,
              color: "rgba(242, 237, 230, 0.7)",
              maxWidth: 880,
            }}
          >
            Create a link-in-bio built for your profession — designers,
            developers, musicians, doctors, and more.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 28,
            color: "#e0a066",
            letterSpacing: 4,
            textTransform: "uppercase",
          }}
        >
          cladly.bio
        </div>
      </div>
    ),
    size,
  );
}
