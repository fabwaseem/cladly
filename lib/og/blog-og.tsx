import { CladlyOgFrame, OG_COLORS, truncateText } from "@/lib/og/brand";

type BlogIndexOgProps = {
  title: string;
  description: string;
};

export function BlogIndexOgContent({ title, description }: BlogIndexOgProps) {
  return (
    <CladlyOgFrame
      footer={
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 28,
              color: OG_COLORS.copper,
              letterSpacing: 4,
              textTransform: "uppercase",
            }}
          >
            cladly.bio/blog
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 26,
              color: OG_COLORS.textSubtle,
            }}
          >
            Blog
          </div>
        </div>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div
          style={{
            display: "flex",
            fontSize: 26,
            letterSpacing: 4,
            textTransform: "uppercase",
            color: OG_COLORS.textSubtle,
          }}
        >
          Cladly Blog
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 72,
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: -2,
            maxWidth: 980,
          }}
        >
          {truncateText(title, 72)}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 32,
            lineHeight: 1.4,
            color: OG_COLORS.textMuted,
            maxWidth: 920,
          }}
        >
          {truncateText(description, 160)}
        </div>
      </div>
    </CladlyOgFrame>
  );
}

type BlogPostOgProps = {
  title: string;
  description: string;
  category: string;
  author: string;
  readingTime: number;
};

export function BlogPostOgContent({
  title,
  description,
  category,
  author,
  readingTime,
}: BlogPostOgProps) {
  return (
    <CladlyOgFrame
      footer={
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 28,
              color: OG_COLORS.accent,
            }}
          >
            cladly.bio/blog
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 26,
              color: OG_COLORS.textSubtle,
            }}
          >
            {author} · {readingTime} min read
          </div>
        </div>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          <div
            style={{
              display: "flex",
              padding: "10px 20px",
              borderRadius: 9999,
              backgroundColor: `${OG_COLORS.accent}33`,
              color: OG_COLORS.text,
              fontSize: 24,
              fontWeight: 600,
              letterSpacing: 2,
              textTransform: "uppercase",
            }}
          >
            {truncateText(category, 32)}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 68,
            fontWeight: 800,
            lineHeight: 1.08,
            letterSpacing: -2,
            maxWidth: 980,
          }}
        >
          {truncateText(title, 90)}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 30,
            lineHeight: 1.4,
            color: OG_COLORS.textMuted,
            maxWidth: 920,
          }}
        >
          {truncateText(description, 150)}
        </div>
      </div>
    </CladlyOgFrame>
  );
}
