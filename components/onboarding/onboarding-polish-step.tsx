"use client";

import { CircleNotch, Sparkle } from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { AI_CREDIT_COSTS } from "@/lib/billing/plans";
import { PLAN_QUERY_KEY, usePlan } from "@/lib/hooks/use-plan";
import { PROFILE_QUERY_KEY } from "@/lib/hooks/use-profile";
import {
  applyPageEnhancementClient,
  generatePageEnhancementClient,
} from "@/lib/page-enhancement/client";
import type { ProfessionId } from "@/lib/professions";
import { getProfessionLabel } from "@/lib/professions";
import type { ProfileType } from "@/lib/profile/types";
import {
  AiGenerateClientError,
  aiGenerateErrorMessage,
  generateSkinTokensClient,
} from "@/lib/skins/ai-generate";
import { toast } from "@/lib/toast";

const LOADING_LINES = [
  "Polishing your look…",
  "Creating your page…",
  "Picking the perfect layout…",
  "Writing your bio…",
  "Adding your links…",
  "Tuning colors and fonts…",
  "Arranging your blocks…",
  "Making it shine…",
  "Almost there…",
] as const;

const PROMPT_MAX = 800;

function useRotatingLine(active: boolean) {
  const [line, setLine] = useState(
    () => LOADING_LINES[Math.floor(Math.random() * LOADING_LINES.length)],
  );

  useEffect(() => {
    if (!active) return;

    const id = window.setInterval(() => {
      setLine((prev) => {
        const options = LOADING_LINES.filter((item) => item !== prev);
        return options[Math.floor(Math.random() * options.length)] ?? prev;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [active]);

  return line;
}

type OnboardingPolishStepProps = {
  profileId: string;
  baseSkinId: string;
  displayName: string;
  bio: string;
  profession: ProfessionId | "";
  professionOther: string;
  profileType: ProfileType;
  onComplete: () => void;
  onSkip: () => void;
};

export function OnboardingPolishStep({
  profileId,
  baseSkinId,
  displayName,
  bio,
  profession,
  professionOther,
  profileType,
  onComplete,
  onSkip,
}: OnboardingPolishStepProps) {
  const queryClient = useQueryClient();
  const { aiEnabled, canUse, canAffordAi, aiCredits } = usePlan();

  const professionLabel = getProfessionLabel(profession, professionOther);

  const [prompt, setPrompt] = useState(() => {
    const lines = [
      professionLabel ? `I'm a ${professionLabel.toLowerCase()}` : "",
      profileType === "business" ? "professional brand page" : "personal page",
      displayName.trim() ? `for ${displayName.trim()}` : "",
      bio.trim() ? `Bio: ${bio.trim()}` : "",
    ].filter(Boolean);
    return lines.join("\n");
  });
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadingLine = useRotatingLine(generating);

  const canRunSkin =
    aiEnabled && canUse("aiSkin") && canAffordAi("aiSkin");
  const canRunEnhance =
    aiEnabled && canUse("aiEnhance") && canAffordAi("aiEnhance");


  async function applySkinTokens(
    tokens: Awaited<ReturnType<typeof generateSkinTokensClient>>,
  ) {
    const response = await fetch("/api/skins/customize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        profileId,
        baseSkinId,
        customization: tokens,
        source: "ai_generated",
      }),
    });

    if (!response.ok) {
      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      throw new Error(data?.error ?? "Could not save custom skin");
    }

    const data = (await response.json()) as { profile?: unknown };
    if (data.profile) {
      queryClient.setQueryData(PROFILE_QUERY_KEY, { profile: data.profile });
    }
  }

  async function handleGenerate() {
    const text = prompt.trim();
    if (!text) {
      setError("Tell us about your vibe, links, and what your page is for.");
      return;
    }

    if (!canRunEnhance && !canRunSkin) {
      setError(
        !aiEnabled
          ? "AI is not available right now."
          : `You need at least ${AI_CREDIT_COSTS.aiEnhance} Cladly credits to polish your page.`,
      );
      return;
    }

    setGenerating(true);
    setError(null);

    const instructions = text.slice(0, PROMPT_MAX);
    const skinDescription = text.slice(0, 500);

    try {
      let enhanceOk = !canRunEnhance;
      let skinOk = !canRunSkin;

      if (canRunEnhance) {
        try {
          const suggestion = await generatePageEnhancementClient(
            profileId,
            instructions,
          );
          await applyPageEnhancementClient(profileId, suggestion);
          enhanceOk = true;
        } catch (err) {
          const code =
            err instanceof AiGenerateClientError
              ? err.code
              : "generation_failed";
          setError(aiGenerateErrorMessage(code));
          enhanceOk = false;
        }
      }

      if (canRunSkin && enhanceOk) {
        try {
          const tokens = await generateSkinTokensClient(
            skinDescription,
            baseSkinId,
          );
          await applySkinTokens(tokens);
          skinOk = true;
        } catch (err) {
          skinOk = false;
          toast.error(
            err instanceof AiGenerateClientError
              ? aiGenerateErrorMessage(err.code)
              : "Look generation failed — your page content was still updated.",
          );
        }
      }

      await queryClient.invalidateQueries({ queryKey: PLAN_QUERY_KEY });
      await queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });

      if (!enhanceOk) {
        return;
      }

      if (enhanceOk && skinOk) {
        toast.success("Your page is polished and ready");
      } else if (enhanceOk) {
        toast.success("Your page content is ready");
      }

      onComplete();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Try again.",
      );
    } finally {
      setGenerating(false);
    }
  }

  if (generating) {
    return (
      <div className="flex flex-col items-center py-8 text-center">
        <CircleNotch className="h-10 w-10 animate-spin text-clad-accent" />
        <p className="mt-6 font-display text-lg font-semibold text-clad-ink">
          {loadingLine}
        </p>
        <p className="mt-2 text-sm text-clad-ink-muted">
          {canRunSkin && canRunEnhance
            ? "Building your page, then generating your look"
            : canRunEnhance
              ? "Building your page content"
              : "Generating your look"}
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-bold tracking-tight text-clad-ink">
        Polish your page
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-clad-ink-muted">
        Describe your vibe, links, and anything else — AI will build your page
        and look from this.
      </p>

      <div className="mt-6 space-y-2">
        <label className="text-sm font-medium text-clad-ink">
          Tell us everything
        </label>
        <textarea
          value={prompt}
          onChange={(event) => {
            setPrompt(event.target.value);
            if (error) setError(null);
          }}
          maxLength={PROMPT_MAX}
          placeholder={`e.g. Dark minimal developer portfolio. Links: GitHub github.com/you, portfolio yours.com. Hire me for React projects.`}
          className="flex min-h-36 w-full rounded-clad-md border border-clad-border-strong bg-clad-surface px-4 py-3 text-sm leading-relaxed text-clad-ink transition-colors placeholder:text-clad-ink-muted focus-visible:border-clad-accent focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-clad-accent/15"
        />
        <p className="text-right font-mono text-[11px] text-clad-ink-muted">
          {prompt.length}/{PROMPT_MAX}
        </p>
      </div>

      {error ? <p className="mt-3 text-sm text-clad-error">{error}</p> : null}

      <Button
        className="mt-6 w-full"
        onClick={() => void handleGenerate()}
        disabled={!prompt.trim() || (!canRunEnhance && !canRunSkin)}
      >
        <Sparkle className="h-4 w-4" weight="fill" />
        Generate my page
      </Button>

      <button
        type="button"
        onClick={onSkip}
        className="mt-4 w-full text-center text-sm font-medium text-clad-ink-muted transition-colors hover:text-clad-ink"
      >
        I&apos;ll do this later
      </button>
    </div>
  );
}
