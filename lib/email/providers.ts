export type EmailProvider = {
  domain: string;
  label: string;
  color: string;
};

export const EMAIL_PROVIDERS: EmailProvider[] = [
  { domain: "gmail.com", label: "Gmail", color: "#ea4335" },
  { domain: "yahoo.com", label: "Yahoo", color: "#6001d2" },
  { domain: "outlook.com", label: "Outlook", color: "#0078d4" },
  { domain: "hotmail.com", label: "Hotmail", color: "#0072c6" },
  { domain: "icloud.com", label: "iCloud", color: "#3693f3" },
  { domain: "proton.me", label: "Proton", color: "#6d4aff" },
  { domain: "live.com", label: "Live", color: "#0078d4" },
  { domain: "aol.com", label: "AOL", color: "#ff6600" },
  { domain: "me.com", label: "Me", color: "#3693f3" },
];

export function parseEmailForSuggestions(value: string): {
  local: string;
  domainQuery: string | null;
} {
  const atIndex = value.indexOf("@");
  if (atIndex === -1) {
    return { local: value, domainQuery: null };
  }

  if (value.indexOf("@", atIndex + 1) !== -1) {
    return { local: value, domainQuery: null };
  }

  return {
    local: value.slice(0, atIndex),
    domainQuery: value.slice(atIndex + 1),
  };
}

export function filterEmailProviders(domainQuery: string): EmailProvider[] {
  const query = domainQuery.toLowerCase();

  if (!query) {
    return EMAIL_PROVIDERS;
  }

  if (EMAIL_PROVIDERS.some((provider) => provider.domain === query)) {
    return [];
  }

  return EMAIL_PROVIDERS.filter(
    (provider) =>
      provider.domain.startsWith(query) || provider.label.toLowerCase().startsWith(query),
  );
}

export function buildEmailSuggestion(local: string, domain: string): string {
  return `${local}@${domain}`;
}
