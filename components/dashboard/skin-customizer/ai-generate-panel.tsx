"use client";

import { CircleNotch, Sparkle } from "@phosphor-icons/react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  aiGenerateErrorMessage,
  AiGenerateClientError,
  generateSkinTokensClient,
} from "@/lib/skins/ai-generate";
import type { UserSkinCustomization } from "@/lib/skins/tokens";
import { cn } from "@/lib/utils";

const PROMPT_SUGGESTIONS = [
  "Dark cyberpunk musician, neon purple and cyan",
  "Warm editorial portfolio, cream paper and serif headings",
  "Minimal SaaS founder, clean white and indigo accent",
  "Moody film photographer, grain noise and muted teal",
  "Luxury gold on midnight black, expressive motion",
  "Retro terminal hacker, green phosphor on black grid",
] as const;

type AiGeneratePanelProps = {
  skinId: string;
  disabled?: boolean;
  onGenerated: (tokens: UserSkinCustomization, prompt: string) => void;
};

export function AiGeneratePanel({
  skinId,
  disabled = false,
  onGenerated,
}: AiGeneratePanelProps) {
  const [prompt, setPrompt] = useState("");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerate() {
    const text = prompt.trim();
    if (!text || generating || disabled) return;

    setGenerating(true);
    setError(null);

    try {
      const tokens = await generateSkinTokensClient(text, skinId);
      onGenerated(tokens, text);
    } catch (err) {
      const code =
        err instanceof AiGenerateClientError ? err.code : "generation_failed";
      setError(aiGenerateErrorMessage(code));
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="mt-4 grid gap-4">
      <div>
        <p className="text-sm font-medium text-clad-ink">Describe your vibe</p>
        <p className="mt-0.5 text-xs text-clad-ink-muted">
          AI generates colors, typography, layout, and background from your
          description. Preview updates instantly — save when you love it.
        </p>
      </div>

      <textarea
        className="min-h-28 resize-y rounded-clad-md border border-clad-border bg-clad-surface px-3 py-2.5 text-sm leading-relaxed text-clad-ink placeholder:text-clad-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clad-accent/40 disabled:cursor-not-allowed disabled:opacity-60"
        placeholder="e.g. dark cyberpunk musician, neon purple glow, pill links, expressive motion"
        value={prompt}
        maxLength={500}
        onChange={(event) => {
          setPrompt(event.target.value);
          if (error) setError(null);
        }}
        disabled={disabled || generating}
        onKeyDown={(event) => {
          if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
            event.preventDefault();
            void handleGenerate();
          }
        }}
      />

      <div className="flex items-center justify-between gap-2 text-xs text-clad-ink-muted">
        <span>{prompt.length}/500</span>
        <span className="hidden sm:inline">⌘/Ctrl + Enter to generate</span>
      </div>

      <div className="flex flex-wrap gap-2">
        {PROMPT_SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            disabled={disabled || generating}
            onClick={() => {
              setPrompt(suggestion);
              if (error) setError(null);
            }}
            className={cn(
              "rounded-full border border-clad-border bg-clad-surface-2 px-3 py-1 text-left text-xs text-clad-ink-muted transition-colors",
              "hover:border-clad-accent/30 hover:text-clad-ink",
              "disabled:cursor-not-allowed disabled:opacity-60",
            )}
          >
            {suggestion}
          </button>
        ))}
      </div>

      {error ? (
        <p className="rounded-clad-md border border-clad-error/30 bg-clad-error/5 px-3 py-2 text-xs text-clad-error">
          {error}
        </p>
      ) : null}

      <Button
        onClick={() => void handleGenerate()}
        disabled={disabled || generating || !prompt.trim()}
        className="w-full sm:w-auto"
      >
        {generating ? (
          <CircleNotch className="h-4 w-4 animate-spin" />
        ) : (
          <Sparkle className="h-4 w-4" weight="fill" />
        )}
        {generating ? "Generating look…" : "Generate with AI"}
      </Button>

      {disabled ? (
        <p className="text-xs text-clad-ink-muted">
          AI skin generation is available on Pro.
        </p>
      ) : null}
    </div>
  );
}
