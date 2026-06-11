/** URL → embeddable iframe src transforms for media blocks. */

/** CSP `frame-src` origins for iframe embeds produced by the helpers below. */
export const EMBED_FRAME_ORIGINS = [
  "https://www.youtube-nocookie.com",
  "https://player.vimeo.com",
  "https://open.spotify.com",
  "https://w.soundcloud.com",
  "https://embed.music.apple.com",
  "https://www.google.com",
] as const;

function safeUrl(value: string): URL | null {
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

export function videoEmbedUrl(url: string): string | null {
  const parsed = safeUrl(url);
  if (!parsed) return null;

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");

  if (host === "youtu.be") {
    const id = parsed.pathname.split("/").filter(Boolean)[0];
    return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  }

  if (host === "youtube.com" || host === "m.youtube.com") {
    const segments = parsed.pathname.split("/").filter(Boolean);
    if (segments[0] === "watch") {
      const id = parsed.searchParams.get("v");
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (segments[0] === "shorts" || segments[0] === "embed" || segments[0] === "live") {
      const id = segments[1];
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    return null;
  }

  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const id = parsed.pathname.split("/").filter(Boolean).find((s) => /^\d+$/.test(s));
    return id ? `https://player.vimeo.com/video/${id}` : null;
  }

  return null;
}

export function musicEmbedUrl(url: string): {
  src: string;
  height: number;
} | null {
  const parsed = safeUrl(url);
  if (!parsed) return null;

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");

  if (host === "open.spotify.com" || host === "spotify.com") {
    const segments = parsed.pathname.split("/").filter(Boolean);
    // Locale prefix like /intl-en/track/...
    const start = segments[0]?.startsWith("intl-") ? 1 : 0;
    const kind = segments[start];
    const id = segments[start + 1];
    if (!kind || !id) return null;
    return {
      src: `https://open.spotify.com/embed/${kind}/${id}`,
      height: kind === "track" || kind === "episode" ? 152 : 352,
    };
  }

  if (host === "soundcloud.com") {
    return {
      src: `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&visual=false&show_teaser=false`,
      height: 166,
    };
  }

  if (host === "music.apple.com") {
    return {
      src: `https://embed.music.apple.com${parsed.pathname}${parsed.search}`,
      height: 175,
    };
  }

  return null;
}

export function mapEmbedUrl(address: string, zoom: number): string {
  return `https://www.google.com/maps?q=${encodeURIComponent(address)}&z=${zoom}&output=embed`;
}
