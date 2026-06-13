function clampString(value: unknown, max: number): string | null {
  if (value == null) return null;
  const text = String(value).trim();
  if (!text) return null;
  return text.length > max ? text.slice(0, max) : text;
}

export function coercePageEnhancementPayload(parsed: unknown): unknown {
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    return parsed;
  }

  const raw = parsed as Record<string, unknown>;
  const blocks = Array.isArray(raw.blocks) ? raw.blocks : [];

  return {
    bio: clampString(raw.bio, 180),
    blocks,
  };
}
