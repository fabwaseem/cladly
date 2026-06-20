import type { ReactNode } from "react";

export const OG_SIZE = { width: 1200, height: 630 } as const;
export const OG_CONTENT_TYPE = "image/png";

export const OG_COLORS = {
  background: "#12100e",
  text: "#f2ede6",
  textMuted: "rgba(242, 237, 230, 0.7)",
  textSubtle: "rgba(242, 237, 230, 0.5)",
  accent: "#7b72ff",
  copper: "#e0a066",
} as const;

export function truncateText(text: string, maxLength: number): string {
  const trimmed = text.trim();
  if (trimmed.length <= maxLength) return trimmed;
  return `${trimmed.slice(0, maxLength - 1).trim()}…`;
}

type CladlyOgFrameProps = {
  accent?: string;
  children: ReactNode;
  footer?: ReactNode;
};

export function CladlyOgFrame({
  accent = OG_COLORS.accent,
  children,
  footer,
}: CladlyOgFrameProps) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        backgroundColor: OG_COLORS.background,
        backgroundImage: `radial-gradient(circle at 80% 20%, ${accent}59 0%, transparent 55%), radial-gradient(circle at 10% 90%, rgba(224, 160, 102, 0.25) 0%, transparent 50%)`,
        color: OG_COLORS.text,
        fontFamily: "sans-serif",
      }}
    >
      <CladlyLogoMark />
      {children}
      {footer ?? (
        <div
          style={{
            display: "flex",
            fontSize: 28,
            color: OG_COLORS.copper,
            letterSpacing: 4,
            textTransform: "uppercase",
          }}
        >
          cladly.bio
        </div>
      )}
    </div>
  );
}

export function CladlyLogoMark() {
  return (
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
          backgroundColor: OG_COLORS.accent,
          color: "#ffffff",
          fontSize: 44,
          fontWeight: 800,
        }}
      >
        C
      </div>
      <div style={{ display: "flex", fontSize: 44, fontWeight: 700 }}>
        cladly
      </div>
    </div>
  );
}
