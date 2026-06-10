export type PlatformCategory = "social" | "professional";

export type PlatformId =
  | "instagram"
  | "x"
  | "tiktok"
  | "youtube"
  | "facebook"
  | "threads"
  | "snapchat"
  | "pinterest"
  | "discord"
  | "telegram"
  | "whatsapp"
  | "spotify"
  | "soundcloud"
  | "twitch"
  | "reddit"
  | "bluesky"
  | "linkedin"
  | "github"
  | "dribbble"
  | "behance"
  | "medium"
  | "substack"
  | "calcom"
  | "calendly"
  | "figma"
  | "codepen"
  | "producthunt"
  | "wellfound"
  | "devto"
  | "patreon"
  | "upwork"
  | "fiverr"
  | "etsy"
  | "notion"
  | "custom";

export type PlatformDefinition = {
  id: PlatformId;
  name: string;
  category: PlatformCategory;
  placeholder: string;
  usernamePattern: RegExp;
  usernameHint: string;
  buildUrl: (username: string) => string;
  parseUsername: (url: string) => string | null;
};

const USERNAME_GENERAL = /^[a-zA-Z0-9._-]{1,50}$/;

export const PLATFORMS: PlatformDefinition[] = [
  {
    id: "instagram",
    name: "Instagram",
    category: "social",
    placeholder: "username",
    usernamePattern: /^[a-zA-Z0-9._]{1,30}$/,
    usernameHint: "Use letters, numbers, dots, or underscores (max 30)",
    buildUrl: (u) => `https://instagram.com/${u}`,
    parseUsername: (url) => matchPath(url, /instagram\.com\/([^/?#]+)/i),
  },
  {
    id: "x",
    name: "X",
    category: "social",
    placeholder: "username",
    usernamePattern: /^[a-zA-Z0-9_]{1,15}$/,
    usernameHint: "Use letters, numbers, or underscores (max 15)",
    buildUrl: (u) => `https://x.com/${u}`,
    parseUsername: (url) =>
      matchPath(url, /(?:twitter|x)\.com\/([^/?#]+)/i),
  },
  {
    id: "tiktok",
    name: "TikTok",
    category: "social",
    placeholder: "username",
    usernamePattern: /^[a-zA-Z0-9._]{2,24}$/,
    usernameHint: "Use letters, numbers, dots, or underscores",
    buildUrl: (u) => `https://tiktok.com/@${u.replace(/^@/, "")}`,
    parseUsername: (url) => matchPath(url, /tiktok\.com\/@?([^/?#]+)/i),
  },
  {
    id: "youtube",
    name: "YouTube",
    category: "social",
    placeholder: "handle",
    usernamePattern: /^[a-zA-Z0-9._-]{3,30}$/,
    usernameHint: "Channel handle without @",
    buildUrl: (u) => `https://youtube.com/@${u.replace(/^@/, "")}`,
    parseUsername: (url) =>
      matchPath(url, /youtube\.com\/@([^/?#]+)/i) ??
      matchPath(url, /youtube\.com\/(?:c|channel|user)\/([^/?#]+)/i),
  },
  {
    id: "facebook",
    name: "Facebook",
    category: "social",
    placeholder: "username",
    usernamePattern: /^[a-zA-Z0-9.]{5,50}$/,
    usernameHint: "Facebook username or page slug",
    buildUrl: (u) => `https://facebook.com/${u}`,
    parseUsername: (url) => matchPath(url, /facebook\.com\/([^/?#]+)/i),
  },
  {
    id: "threads",
    name: "Threads",
    category: "social",
    placeholder: "username",
    usernamePattern: /^[a-zA-Z0-9._]{1,30}$/,
    usernameHint: "Threads username without @",
    buildUrl: (u) => `https://threads.net/@${u.replace(/^@/, "")}`,
    parseUsername: (url) => matchPath(url, /threads\.net\/@?([^/?#]+)/i),
  },
  {
    id: "snapchat",
    name: "Snapchat",
    category: "social",
    placeholder: "username",
    usernamePattern: /^[a-zA-Z0-9._-]{3,15}$/,
    usernameHint: "Snapchat username",
    buildUrl: (u) => `https://snapchat.com/add/${u}`,
    parseUsername: (url) => matchPath(url, /snapchat\.com\/add\/([^/?#]+)/i),
  },
  {
    id: "pinterest",
    name: "Pinterest",
    category: "social",
    placeholder: "username",
    usernamePattern: /^[a-zA-Z0-9_]{3,30}$/,
    usernameHint: "Pinterest username",
    buildUrl: (u) => `https://pinterest.com/${u}`,
    parseUsername: (url) => matchPath(url, /pinterest\.com\/([^/?#]+)/i),
  },
  {
    id: "discord",
    name: "Discord",
    category: "social",
    placeholder: "invite-code",
    usernamePattern: /^[a-zA-Z0-9-]{2,32}$/,
    usernameHint: "Server invite code (from discord.gg/…)",
    buildUrl: (u) => `https://discord.gg/${u}`,
    parseUsername: (url) =>
      matchPath(url, /discord\.gg\/([^/?#]+)/i) ??
      matchPath(url, /discord\.com\/invite\/([^/?#]+)/i),
  },
  {
    id: "telegram",
    name: "Telegram",
    category: "social",
    placeholder: "username",
    usernamePattern: /^[a-zA-Z0-9_]{5,32}$/,
    usernameHint: "Telegram username without @",
    buildUrl: (u) => `https://t.me/${u.replace(/^@/, "")}`,
    parseUsername: (url) => matchPath(url, /t\.me\/([^/?#]+)/i),
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    category: "social",
    placeholder: "phone number",
    usernamePattern: /^\+?[0-9]{8,15}$/,
    usernameHint: "Phone number with country code, digits only",
    buildUrl: (u) => `https://wa.me/${u.replace(/\D/g, "")}`,
    parseUsername: (url) => {
      const digits = matchPath(url, /wa\.me\/([0-9]+)/i);
      return digits ?? null;
    },
  },
  {
    id: "spotify",
    name: "Spotify",
    category: "social",
    placeholder: "artist or user id",
    usernamePattern: /^[a-zA-Z0-9]{22}$/,
    usernameHint: "Spotify artist or user ID (22 characters)",
    buildUrl: (u) => `https://open.spotify.com/user/${u}`,
    parseUsername: (url) =>
      matchPath(url, /open\.spotify\.com\/(?:artist|user)\/([^/?#]+)/i),
  },
  {
    id: "soundcloud",
    name: "SoundCloud",
    category: "social",
    placeholder: "username",
    usernamePattern: /^[a-zA-Z0-9_-]{3,25}$/,
    usernameHint: "SoundCloud username",
    buildUrl: (u) => `https://soundcloud.com/${u}`,
    parseUsername: (url) => matchPath(url, /soundcloud\.com\/([^/?#]+)/i),
  },
  {
    id: "twitch",
    name: "Twitch",
    category: "social",
    placeholder: "username",
    usernamePattern: /^[a-zA-Z0-9_]{4,25}$/,
    usernameHint: "Twitch username",
    buildUrl: (u) => `https://twitch.tv/${u}`,
    parseUsername: (url) => matchPath(url, /twitch\.tv\/([^/?#]+)/i),
  },
  {
    id: "reddit",
    name: "Reddit",
    category: "social",
    placeholder: "username",
    usernamePattern: /^[a-zA-Z0-9_-]{3,20}$/,
    usernameHint: "Reddit username",
    buildUrl: (u) => `https://reddit.com/u/${u}`,
    parseUsername: (url) =>
      matchPath(url, /reddit\.com\/u(?:ser)?\/([^/?#]+)/i),
  },
  {
    id: "bluesky",
    name: "Bluesky",
    category: "social",
    placeholder: "handle.bsky.social",
    usernamePattern: /^[a-zA-Z0-9.-]+\.bsky\.social$/,
    usernameHint: "Full handle like name.bsky.social",
    buildUrl: (u) =>
      `https://bsky.app/profile/${u.includes(".") ? u : `${u}.bsky.social`}`,
    parseUsername: (url) => matchPath(url, /bsky\.app\/profile\/([^/?#]+)/i),
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    category: "professional",
    placeholder: "username",
    usernamePattern: /^[a-zA-Z0-9-]{3,100}$/,
    usernameHint: "LinkedIn profile slug (linkedin.com/in/…)",
    buildUrl: (u) => `https://linkedin.com/in/${u}`,
    parseUsername: (url) => matchPath(url, /linkedin\.com\/in\/([^/?#]+)/i),
  },
  {
    id: "github",
    name: "GitHub",
    category: "professional",
    placeholder: "username",
    usernamePattern: /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/,
    usernameHint: "GitHub username",
    buildUrl: (u) => `https://github.com/${u}`,
    parseUsername: (url) => matchPath(url, /github\.com\/([^/?#]+)/i),
  },
  {
    id: "dribbble",
    name: "Dribbble",
    category: "professional",
    placeholder: "username",
    usernamePattern: USERNAME_GENERAL,
    usernameHint: "Dribbble username",
    buildUrl: (u) => `https://dribbble.com/${u}`,
    parseUsername: (url) => matchPath(url, /dribbble\.com\/([^/?#]+)/i),
  },
  {
    id: "behance",
    name: "Behance",
    category: "professional",
    placeholder: "username",
    usernamePattern: USERNAME_GENERAL,
    usernameHint: "Behance username",
    buildUrl: (u) => `https://behance.net/${u}`,
    parseUsername: (url) => matchPath(url, /behance\.net\/([^/?#]+)/i),
  },
  {
    id: "medium",
    name: "Medium",
    category: "professional",
    placeholder: "username",
    usernamePattern: /^[a-zA-Z0-9._-]{1,30}$/,
    usernameHint: "Medium @username",
    buildUrl: (u) => `https://medium.com/@${u.replace(/^@/, "")}`,
    parseUsername: (url) => matchPath(url, /medium\.com\/@([^/?#]+)/i),
  },
  {
    id: "substack",
    name: "Substack",
    category: "professional",
    placeholder: "newsletter",
    usernamePattern: /^[a-zA-Z0-9-]{1,63}$/,
    usernameHint: "Substack subdomain (yourname.substack.com)",
    buildUrl: (u) => `https://${u}.substack.com`,
    parseUsername: (url) => {
      try {
        const host = new URL(url).hostname.toLowerCase();
        if (host.endsWith(".substack.com") && host !== "substack.com") {
          return host.replace(/\.substack\.com$/, "");
        }
      } catch {
        return null;
      }
      return null;
    },
  },
  {
    id: "calcom",
    name: "Cal.com",
    category: "professional",
    placeholder: "username",
    usernamePattern: USERNAME_GENERAL,
    usernameHint: "Cal.com booking username",
    buildUrl: (u) => `https://cal.com/${u}`,
    parseUsername: (url) => matchPath(url, /cal\.com\/([^/?#]+)/i),
  },
  {
    id: "calendly",
    name: "Calendly",
    category: "professional",
    placeholder: "username",
    usernamePattern: USERNAME_GENERAL,
    usernameHint: "Calendly username",
    buildUrl: (u) => `https://calendly.com/${u}`,
    parseUsername: (url) => matchPath(url, /calendly\.com\/([^/?#]+)/i),
  },
  {
    id: "figma",
    name: "Figma",
    category: "professional",
    placeholder: "username",
    usernamePattern: USERNAME_GENERAL,
    usernameHint: "Figma @username",
    buildUrl: (u) => `https://figma.com/@${u.replace(/^@/, "")}`,
    parseUsername: (url) => matchPath(url, /figma\.com\/@([^/?#]+)/i),
  },
  {
    id: "codepen",
    name: "CodePen",
    category: "professional",
    placeholder: "username",
    usernamePattern: USERNAME_GENERAL,
    usernameHint: "CodePen username",
    buildUrl: (u) => `https://codepen.io/${u}`,
    parseUsername: (url) => matchPath(url, /codepen\.io\/([^/?#]+)/i),
  },
  {
    id: "producthunt",
    name: "Product Hunt",
    category: "professional",
    placeholder: "username",
    usernamePattern: USERNAME_GENERAL,
    usernameHint: "Product Hunt @username",
    buildUrl: (u) => `https://producthunt.com/@${u.replace(/^@/, "")}`,
    parseUsername: (url) => matchPath(url, /producthunt\.com\/@([^/?#]+)/i),
  },
  {
    id: "wellfound",
    name: "Wellfound",
    category: "professional",
    placeholder: "username",
    usernamePattern: USERNAME_GENERAL,
    usernameHint: "Wellfound profile slug",
    buildUrl: (u) => `https://wellfound.com/u/${u}`,
    parseUsername: (url) => matchPath(url, /wellfound\.com\/u\/([^/?#]+)/i),
  },
  {
    id: "devto",
    name: "dev.to",
    category: "professional",
    placeholder: "username",
    usernamePattern: /^[a-zA-Z0-9_-]{1,30}$/,
    usernameHint: "dev.to username",
    buildUrl: (u) => `https://dev.to/${u}`,
    parseUsername: (url) => matchPath(url, /dev\.to\/([^/?#]+)/i),
  },
  {
    id: "patreon",
    name: "Patreon",
    category: "professional",
    placeholder: "username",
    usernamePattern: USERNAME_GENERAL,
    usernameHint: "Patreon username",
    buildUrl: (u) => `https://patreon.com/${u}`,
    parseUsername: (url) => matchPath(url, /patreon\.com\/([^/?#]+)/i),
  },
  {
    id: "upwork",
    name: "Upwork",
    category: "professional",
    placeholder: "profile slug",
    usernamePattern: USERNAME_GENERAL,
    usernameHint: "Upwork freelancer profile slug",
    buildUrl: (u) => `https://upwork.com/freelancers/${u}`,
    parseUsername: (url) =>
      matchPath(url, /upwork\.com\/freelancers\/([^/?#]+)/i),
  },
  {
    id: "fiverr",
    name: "Fiverr",
    category: "professional",
    placeholder: "username",
    usernamePattern: USERNAME_GENERAL,
    usernameHint: "Fiverr username",
    buildUrl: (u) => `https://fiverr.com/${u}`,
    parseUsername: (url) => matchPath(url, /fiverr\.com\/([^/?#]+)/i),
  },
  {
    id: "etsy",
    name: "Etsy",
    category: "professional",
    placeholder: "shop name",
    usernamePattern: USERNAME_GENERAL,
    usernameHint: "Etsy shop name",
    buildUrl: (u) => `https://etsy.com/shop/${u}`,
    parseUsername: (url) => matchPath(url, /etsy\.com\/shop\/([^/?#]+)/i),
  },
  {
    id: "notion",
    name: "Notion",
    category: "professional",
    placeholder: "page slug",
    usernamePattern: /^[a-zA-Z0-9-]{1,100}$/,
    usernameHint: "Notion public page slug",
    buildUrl: (u) => `https://notion.so/${u}`,
    parseUsername: (url) => matchPath(url, /notion\.so\/([^/?#]+)/i),
  },
  {
    id: "custom",
    name: "Website",
    category: "professional",
    placeholder: "https://yoursite.com",
    usernamePattern: /^$/,
    usernameHint: "",
    buildUrl: (u) => u,
    parseUsername: () => null,
  },
];

const PLATFORM_MAP = new Map(PLATFORMS.map((p) => [p.id, p]));

export const PRESET_PLATFORMS = PLATFORMS.filter((p) => p.id !== "custom");

export const PLATFORM_IDS = PLATFORMS.map((p) => p.id) as [
  PlatformId,
  ...PlatformId[],
];

export function getPlatform(id: string | null | undefined): PlatformDefinition {
  if (id && PLATFORM_MAP.has(id as PlatformId)) {
    return PLATFORM_MAP.get(id as PlatformId)!;
  }
  return PLATFORM_MAP.get("custom")!;
}

export function isPresetPlatform(id: string | null | undefined): boolean {
  return Boolean(id && id !== "custom" && PLATFORM_MAP.has(id as PlatformId));
}

function matchPath(url: string, pattern: RegExp): string | null {
  try {
    const { pathname, hostname } = new URL(url);
    const match = `${hostname}${pathname}`.match(pattern) ?? url.match(pattern);
    const value = match?.[1];
    return value ? decodeURIComponent(value) : null;
  } catch {
    return null;
  }
}
