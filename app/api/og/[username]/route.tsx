import { ImageResponse } from "next/og";

import { getPublishedProfile } from "@/lib/services/profile";

export const runtime = "nodejs";

const size = { width: 1200, height: 630 };

type RouteContext = {
  params: Promise<{ username: string }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  const { username } = await params;

  const profile = await getPublishedProfile(username);

  if (!profile) {
    return new Response("Not found", { status: 404 });
  }

  const displayName = profile.displayName ?? profile.username;
  const accent = profile.accentColor ?? "#7b72ff";
  const bio = profile.bio
    ? profile.bio.length > 140
      ? `${profile.bio.slice(0, 140)}…`
      : profile.bio
    : null;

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
          backgroundImage: `radial-gradient(circle at 85% 15%, ${accent}59 0%, transparent 55%), radial-gradient(circle at 10% 95%, ${accent}26 0%, transparent 50%)`,
          color: "#f2ede6",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 24,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 96,
              height: 96,
              borderRadius: 9999,
              backgroundColor: accent,
              color: "#ffffff",
              fontSize: 48,
              fontWeight: 800,
              textTransform: "uppercase",
            }}
          >
            {displayName.slice(0, 1)}
          </div>
          {profile.profession ? (
            <div
              style={{
                display: "flex",
                fontSize: 26,
                letterSpacing: 4,
                textTransform: "uppercase",
                color: "rgba(242, 237, 230, 0.6)",
              }}
            >
              {profile.profession}
            </div>
          ) : null}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              fontSize: 80,
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: -2,
              maxWidth: 980,
            }}
          >
            {displayName}
          </div>
          {bio ? (
            <div
              style={{
                fontSize: 32,
                lineHeight: 1.4,
                color: "rgba(242, 237, 230, 0.7)",
                maxWidth: 920,
              }}
            >
              {bio}
            </div>
          ) : null}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", fontSize: 30, color: accent }}>
            cladly.bio/{profile.username}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 26,
              color: "rgba(242, 237, 230, 0.5)",
            }}
          >
            cladly
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      headers: {
        "Cache-Control": "public, max-age=3600, s-maxage=86400",
      },
    },
  );
}
