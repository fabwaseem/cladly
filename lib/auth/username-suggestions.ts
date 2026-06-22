import { usernameSchema } from "@/lib/validations/profile";

const SUGGESTION_SUFFIXES = [9, 1, 5, 4, 2, 3, 7, 8, 0, 6] as const;

export function buildUsernameSuggestionCandidates(
  baseUsername: string,
  limit = 12,
): string[] {
  const base = baseUsername.trim().toLowerCase();
  if (!base) return [];

  const candidates: string[] = [];

  for (const suffix of SUGGESTION_SUFFIXES) {
    const candidate = `${base}${suffix}`;
    if (usernameSchema.safeParse(candidate).success) {
      candidates.push(candidate);
    }
    if (candidates.length >= limit) break;
  }

  if (candidates.length < limit) {
    for (let index = 10; index < 100 && candidates.length < limit; index += 1) {
      const candidate = `${base}${index}`;
      if (
        usernameSchema.safeParse(candidate).success &&
        !candidates.includes(candidate)
      ) {
        candidates.push(candidate);
      }
    }
  }

  return candidates;
}
