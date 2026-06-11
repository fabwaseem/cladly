export type DeviceType = "mobile" | "tablet" | "desktop";

export function parseDeviceType(userAgent: string | null): DeviceType | null {
  if (!userAgent) return null;
  const ua = userAgent.toLowerCase();

  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/.test(ua)) {
    return "tablet";
  }
  if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/.test(ua)) {
    return "mobile";
  }
  return "desktop";
}

/**
 * Normalizes a raw referrer URL to a comparable host, e.g.
 * "https://l.instagram.com/?u=…" → "instagram.com". Returns null for
 * direct/unknown traffic and same-site referrers.
 */
export function parseReferrerHost(
  referrer: string | null,
  ownHost?: string | null,
): string | null {
  if (!referrer) return null;

  try {
    const url = new URL(referrer);
    let host = url.hostname.toLowerCase().replace(/^www\./, "");

    // Collapse well-known tracking/short subdomains to their main domain.
    const collapse: Record<string, string> = {
      "l.instagram.com": "instagram.com",
      "lm.instagram.com": "instagram.com",
      "l.facebook.com": "facebook.com",
      "lm.facebook.com": "facebook.com",
      "t.co": "x.com",
      "twitter.com": "x.com",
      "youtu.be": "youtube.com",
      "m.youtube.com": "youtube.com",
      "vm.tiktok.com": "tiktok.com",
      "m.tiktok.com": "tiktok.com",
      "out.reddit.com": "reddit.com",
      "away.vk.com": "vk.com",
      "lnkd.in": "linkedin.com",
    };
    host = collapse[host] ?? host;

    if (ownHost && host === ownHost.toLowerCase().replace(/^www\./, "")) {
      return null;
    }

    return host || null;
  } catch {
    return null;
  }
}

/** Human label for a referrer host ("instagram.com" → "Instagram"). */
export function referrerLabel(host: string | null): string {
  if (!host) return "Direct";

  const labels: Record<string, string> = {
    "instagram.com": "Instagram",
    "facebook.com": "Facebook",
    "x.com": "X",
    "tiktok.com": "TikTok",
    "youtube.com": "YouTube",
    "linkedin.com": "LinkedIn",
    "reddit.com": "Reddit",
    "google.com": "Google",
    "bing.com": "Bing",
    "duckduckgo.com": "DuckDuckGo",
    "pinterest.com": "Pinterest",
    "snapchat.com": "Snapchat",
    "github.com": "GitHub",
    "whatsapp.com": "WhatsApp",
    "telegram.org": "Telegram",
  };

  return labels[host] ?? host;
}

const COUNTRY_NAMES =
  typeof Intl !== "undefined" && "DisplayNames" in Intl
    ? new Intl.DisplayNames(["en"], { type: "region" })
    : null;

/** "PK" → "Pakistan". Falls back to the code itself. */
export function countryName(code: string | null): string {
  if (!code) return "Unknown";
  try {
    return COUNTRY_NAMES?.of(code.toUpperCase()) ?? code;
  } catch {
    return code;
  }
}

/** "PK" → 🇵🇰 regional-indicator emoji. */
export function countryFlag(code: string | null): string {
  if (!code || code.length !== 2) return "🌍";
  const base = 0x1f1e6;
  const chars = code.toUpperCase();
  const first = chars.charCodeAt(0) - 65;
  const second = chars.charCodeAt(1) - 65;
  if (first < 0 || first > 25 || second < 0 || second > 25) return "🌍";
  return String.fromCodePoint(base + first, base + second);
}
