import { isUsernameTaken } from "@/lib/services/profile";
import { usernameSchema } from "@/lib/validations/profile";

import { buildUsernameSuggestionCandidates } from "@/lib/auth/username-suggestions";

export type CheckSignUpUsernameResult = {
  available: boolean;
  reason: string | null;
  suggestions: string[];
};

export async function checkSignUpUsername(
  username: string,
): Promise<CheckSignUpUsernameResult> {
  const parsed = usernameSchema.safeParse(username);

  if (!parsed.success) {
    return {
      available: false,
      reason: parsed.error.issues[0]?.message ?? "Invalid username",
      suggestions: [],
    };
  }

  const taken = await isUsernameTaken(parsed.data);

  if (!taken) {
    return {
      available: true,
      reason: null,
      suggestions: [],
    };
  }

  const candidates = buildUsernameSuggestionCandidates(parsed.data);
  const suggestions: string[] = [];

  for (const candidate of candidates) {
    if (!(await isUsernameTaken(candidate))) {
      suggestions.push(candidate);
      if (suggestions.length >= 4) break;
    }
  }

  return {
    available: false,
    reason: "That username is already taken",
    suggestions,
  };
}
