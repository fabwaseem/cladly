import type { UserSkinCustomization } from "@/lib/skins/tokens";
import { SkinTokensPartialSchema } from "@/lib/skins/tokens-schema";

function utf8ToBase64Url(json: string): string {
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function base64UrlToUtf8(encoded: string): string {
  const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeSkinDraft(customization: UserSkinCustomization): string {
  return utf8ToBase64Url(JSON.stringify(customization));
}

export function decodeSkinDraft(
  encoded: string | null | undefined,
): UserSkinCustomization | null {
  if (!encoded) return null;

  try {
    const json = base64UrlToUtf8(encoded);
    const parsed = JSON.parse(json);
    return SkinTokensPartialSchema.parse(parsed);
  } catch {
    return null;
  }
}

export function buildDraftPreviewUrl(
  origin: string,
  username: string,
  customization: UserSkinCustomization,
): string {
  const draft = encodeSkinDraft(customization);
  return `${origin}/${username}?draft=${draft}`;
}
