"use client";

import { ArrowsClockwise, CircleNotch, Sparkle } from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { PLAN_QUERY_KEY } from "@/lib/hooks/use-plan";
import {
  AI_STYLE_PRESET_SAMPLE_SIZE,
  pickRandomStylePresets,
  type AiStylePreset,
} from "@/lib/skins/ai-style-presets";
import {
  aiGenerateErrorMessage,
  AiGenerateClientError,
  generateSkinTokensClient,
} from "@/lib/skins/ai-generate";
import type { UserSkinCustomization } from "@/lib/skins/tokens";
import { cn } from "@/lib/utils";

type AiGeneratePanelProps = {
  skinId: string;
  disabled?: boolean;
  /** Hides the in-panel title and description (e.g. inside a modal). */
  embedded?: boolean;
  /** When true, copy reflects auto-save flow instead of manual save in Customize. */
  autoApply?: boolean;
  onGenerated: (
    tokens: UserSkinCustomization,
    prompt: string,
  ) => void | Promise<void>;
};

export function AiGeneratePanel({
  skinId,
  disabled = false,
  embedded = false,
  autoApply = false,
  onGenerated,
}: AiGeneratePanelProps) {
  const queryClient = useQueryClient();
  const [prompt, setPrompt] = useState("");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [visiblePresets, setVisiblePresets] = useState(() =>
    pickRandomStylePresets(AI_STYLE_PRESET_SAMPLE_SIZE),
  );

  async function handleGenerate() {
    const text = prompt.trim();
    if (!text || generating || disabled) return;

    setGenerating(true);
    setError(null);

    try {
      const tokens = await generateSkinTokensClient(text, skinId);
      await onGenerated(tokens, text);
      await queryClient.invalidateQueries({ queryKey: PLAN_QUERY_KEY });
    } catch (err) {
      const code =
        err instanceof AiGenerateClientError ? err.code : "generation_failed";
      setError(
        err instanceof AiGenerateClientError
          ? aiGenerateErrorMessage(code)
          : err instanceof Error && err.message
            ? err.message
            : aiGenerateErrorMessage(code),
      );
    } finally {
      setGenerating(false);
    }
  }

  function applyStylePreset(preset: AiStylePreset) {
    setPrompt(preset.prompt);
    if (error) setError(null);
  }

  const trimmedPrompt = prompt.trim();

  return (
    <div className="grid gap-4">
      {!embedded ? (
        <div>
          <p className="text-sm font-medium text-clad-ink">Describe your vibe</p>
          <p className="mt-0.5 text-xs text-clad-ink-muted">
            AI generates colors, typography, layout, and background from your
            description.
            {autoApply
              ? " Your page updates automatically when generation finishes."
              : " Preview updates instantly — save when you love it."}
          </p>
        </div>
      ) : null}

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

      <div>
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-clad-ink-muted">Style presets</p>
          <button
            type="button"
            disabled={disabled || generating}
            onClick={() =>
              setVisiblePresets(pickRandomStylePresets(AI_STYLE_PRESET_SAMPLE_SIZE))
            }
            aria-label="Show different style presets"
            className={cn(
              "inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-clad-border bg-clad-surface-2 text-clad-ink-muted transition-colors",
              "hover:border-clad-accent/30 hover:text-clad-ink",
              "disabled:cursor-not-allowed disabled:opacity-60",
            )}
          >
            <ArrowsClockwise className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {visiblePresets.map((preset) => {
            const selected = trimmedPrompt === preset.prompt;
            return (
              <button
                key={preset.id}
                type="button"
                disabled={disabled || generating}
                onClick={() => applyStylePreset(preset)}
                aria-pressed={selected}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs transition-colors",
                  "disabled:cursor-not-allowed disabled:opacity-60",
                  selected
                    ? "border-clad-accent bg-clad-accent-subtle text-clad-accent"
                    : "border-clad-border bg-clad-surface-2 text-clad-ink-muted hover:border-clad-accent/30 hover:text-clad-ink",
                )}
              >
                {preset.name}
              </button>
            );
          })}
        </div>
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
        {generating ? "Generating look…" : autoApply ? "Generate & apply" : "Generate with AI"}
      </Button>

      {disabled ? (
        <p className="text-xs text-clad-ink-muted">
          AI skin generation is available on Pro.
        </p>
      ) : null}
    </div>
  );
}
