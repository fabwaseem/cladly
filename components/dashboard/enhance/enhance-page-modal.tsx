"use client";

import {
  ArrowsClockwise,
  CircleNotch,
  Sparkle,
  Trash,
} from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal";
import type { ProfileDto } from "@/lib/api/types";
import type { BlockData } from "@/lib/blocks/types";
import { blockDisplayTitle, getBlockMeta } from "@/lib/blocks/registry";
import { getProfessionLabel } from "@/lib/professions";
import {
  aiGenerateErrorMessage,
  AiGenerateClientError,
  applyPageEnhancementClient,
  generatePageEnhancementClient,
} from "@/lib/page-enhancement/client";
import type { PageEnhancementSuggestion } from "@/lib/page-enhancement/types";
import { PROFILE_QUERY_KEY } from "@/lib/hooks/use-profile";
import { PLAN_QUERY_KEY } from "@/lib/hooks/use-plan";

type EnhanceStep = "input" | "generating" | "preview";

type EnhancePageModalProps = {
  profile: ProfileDto;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPreviewChange: (suggestion: PageEnhancementSuggestion | null) => void;
};

export function EnhancePageModal({
  profile,
  open,
  onOpenChange,
  onPreviewChange,
}: EnhancePageModalProps) {
  const queryClient = useQueryClient();
  const [step, setStep] = useState<EnhanceStep>("input");
  const [instructions, setInstructions] = useState("");
  const [suggestion, setSuggestion] = useState<PageEnhancementSuggestion | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);

  const profession = getProfessionLabel(
    profile.profession,
    profile.professionOther,
  );

  const contextSummary = useMemo(
    () => ({
      name: profile.displayName ?? profile.username,
      profession: profession ?? "Not set",
      bio: profile.bio?.trim() || "Empty",
      blocks: profile.blocks.length,
    }),
    [profile, profession],
  );

  const resetState = useCallback(() => {
    setStep("input");
    setInstructions("");
    setSuggestion(null);
    setError(null);
    setApplying(false);
    onPreviewChange(null);
  }, [onPreviewChange]);

  useEffect(() => {
    if (!open) {
      resetState();
    }
  }, [open, resetState]);

  async function runGeneration() {
    setStep("generating");
    setError(null);

    try {
      const result = await generatePageEnhancementClient(
        profile.id,
        instructions.trim() || undefined,
      );
      setSuggestion(result);
      onPreviewChange(result);
      setStep("preview");
      await queryClient.invalidateQueries({ queryKey: PLAN_QUERY_KEY });
    } catch (err) {
      const code =
        err instanceof AiGenerateClientError ? err.code : "generation_failed";
      setError(aiGenerateErrorMessage(code));
      setStep("input");
    }
  }

  async function handleApply() {
    if (!suggestion || applying) return;

    setApplying(true);
    setError(null);

    try {
      await applyPageEnhancementClient(profile.id, suggestion);
      await queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save changes");
    } finally {
      setApplying(false);
    }
  }

  function handleDiscard() {
    onOpenChange(false);
  }

  function handleRegenerate() {
    setSuggestion(null);
    onPreviewChange(null);
    void runGeneration();
  }

  function handleOpenChange(next: boolean) {
    if (!next) {
      onPreviewChange(null);
    }
    onOpenChange(next);
  }

  return (
    <Modal open={open} onOpenChange={handleOpenChange}>
      <ModalContent className="max-h-[min(90vh,720px)] max-w-2xl overflow-y-auto">
        <ModalHeader>
          <ModalTitle className="flex items-center gap-2">
            <Sparkle className="h-5 w-5 text-clad-accent" weight="duotone" />
            Enhance with AI
          </ModalTitle>
          <ModalDescription>
            AI reviews your profile, blocks, and profession — then suggests an
            improved bio, layout, and content. Preview before saving.
          </ModalDescription>
        </ModalHeader>

        {step === "input" ? (
          <div className="grid gap-4">
            <div>
              <label
                htmlFor="enhance-instructions"
                className="text-sm font-medium text-clad-ink"
              >
                Custom instructions{" "}
                <span className="font-normal text-clad-ink-muted">(optional)</span>
              </label>
              <textarea
                id="enhance-instructions"
                className="mt-2 min-h-28 w-full resize-y rounded-clad-md border border-clad-border bg-clad-surface px-3 py-2.5 text-sm leading-relaxed text-clad-ink placeholder:text-clad-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clad-accent/40"
                placeholder="e.g. Focus on my music releases, add a newsletter signup, keep my Instagram link"
                value={instructions}
                maxLength={800}
                onChange={(event) => setInstructions(event.target.value)}
              />
            </div>

            {error ? (
              <p className="text-sm text-red-600" role="alert">
                {error}
              </p>
            ) : null}
          </div>
        ) : null}

        {step === "generating" ? (
          <div className="flex flex-col items-center gap-3 py-10 text-center">
            <CircleNotch
              className="h-8 w-8 animate-spin text-clad-accent"
              weight="bold"
            />
            <p className="text-sm text-clad-ink-muted">
              Building your enhanced page…
            </p>
          </div>
        ) : null}

        {step === "preview" && suggestion ? (
          <div className="grid gap-4">
            {suggestion.bio !== null ? (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-clad-ink-muted">
                  New bio
                </p>
                <p className="mt-1 text-sm text-clad-ink">{suggestion.bio}</p>
              </div>
            ) : null}

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-clad-ink-muted">
                Suggested blocks ({suggestion.blocks.length})
              </p>
              <ul className="mt-2 max-h-52 space-y-2 overflow-y-auto rounded-clad-md border border-clad-border p-2">
                {suggestion.blocks.map((block, index) => {
                  const meta = getBlockMeta(block.type);
                  const previewBlock = {
                    id: `preview-${index}`,
                    type: block.type,
                    config: block.config,
                  } as BlockData;
                  return (
                    <li
                      key={`${block.type}-${index}`}
                      className="flex items-center justify-between gap-3 rounded-clad-sm bg-clad-surface-2/70 px-3 py-2 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-clad-ink">
                          {blockDisplayTitle(previewBlock)}
                        </p>
                        <p className="truncate text-xs text-clad-ink-muted">
                          {meta.name}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs tabular-nums text-clad-ink-muted">
                        {index + 1}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-2 text-xs text-clad-ink-muted">
                Check the phone preview on the right — nothing is saved until you
                confirm.
              </p>
            </div>

            {error ? (
              <p className="text-sm text-red-600" role="alert">
                {error}
              </p>
            ) : null}
          </div>
        ) : null}

        <ModalFooter>
          {step === "input" ? (
            <>
              <Button variant="secondary" size="sm" onClick={() => handleOpenChange(false)}>
                Cancel
              </Button>
              <Button size="sm" onClick={() => void runGeneration()}>
                <Sparkle className="h-4 w-4" weight="duotone" />
                Generate
              </Button>
            </>
          ) : null}

          {step === "preview" ? (
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleDiscard}
                disabled={applying}
              >
                <Trash className="h-4 w-4" />
                Discard
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleRegenerate}
                disabled={applying}
              >
                <ArrowsClockwise className="h-4 w-4" />
                Regenerate
              </Button>
              <Button size="sm" onClick={() => void handleApply()} disabled={applying}>
                {applying ? (
                  <CircleNotch className="h-4 w-4 animate-spin" />
                ) : (
                  "Save changes"
                )}
              </Button>
            </>
          ) : null}
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
