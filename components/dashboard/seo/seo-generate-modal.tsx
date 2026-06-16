"use client";

import {
  ArrowsClockwise,
  CircleNotch,
  Sparkle,
  Trash,
} from "@phosphor-icons/react";
import { useCallback, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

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
import { PLAN_QUERY_KEY } from "@/lib/hooks/use-plan";
import { useUpdateProfile } from "@/lib/hooks/use-profile";
import { suggestionToProfileUpdate } from "@/lib/seo-generation/apply";
import {
  aiGenerateErrorMessage,
  AiGenerateClientError,
  generateSeoClient,
} from "@/lib/seo-generation/client";
import type { SeoGenerationSuggestion } from "@/lib/seo-generation/types";
import { toast } from "@/lib/toast";
import { updateProfileSchema } from "@/lib/validations/profile";

type SeoGenerateStep = "input" | "generating" | "preview";

type SeoGenerateModalProps = {
  profile: ProfileDto;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function PreviewField({ label, value }: { label: string; value: string | null }) {
  if (!value?.trim()) return null;
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-clad-ink-muted">
        {label}
      </p>
      <p className="mt-1 text-sm leading-relaxed text-clad-ink">{value}</p>
    </div>
  );
}

export function SeoGenerateModal({
  profile,
  open,
  onOpenChange,
}: SeoGenerateModalProps) {
  const queryClient = useQueryClient();
  const updateProfile = useUpdateProfile();
  const [step, setStep] = useState<SeoGenerateStep>("input");
  const [instructions, setInstructions] = useState("");
  const [suggestion, setSuggestion] = useState<SeoGenerationSuggestion | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resetState = useCallback(() => {
    setStep("input");
    setInstructions("");
    setSuggestion(null);
    setError(null);
  }, []);

  useEffect(() => {
    if (!open) resetState();
  }, [open, resetState]);

  async function runGeneration() {
    setStep("generating");
    setError(null);

    try {
      const result = await generateSeoClient(
        profile.id,
        instructions.trim() || undefined,
      );
      setSuggestion(result);
      setStep("preview");
      await queryClient.invalidateQueries({ queryKey: PLAN_QUERY_KEY });
    } catch (err) {
      const code =
        err instanceof AiGenerateClientError ? err.code : "generation_failed";
      setError(aiGenerateErrorMessage(code));
      setStep("input");
    }
  }

  async function handleSave() {
    if (!suggestion || updateProfile.isPending) return;

    setError(null);

    const payload = suggestionToProfileUpdate(suggestion);
    const parsed = updateProfileSchema.safeParse(payload);

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Generated SEO failed validation");
      return;
    }

    try {
      await updateProfile.mutateAsync(parsed.data);
      toast.success("SEO settings saved");
      onOpenChange(false);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not save SEO settings";
      setError(message);
      toast.error(message);
    }
  }

  function handleRegenerate() {
    setSuggestion(null);
    void runGeneration();
  }

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-h-[min(90vh,720px)] max-w-2xl overflow-y-auto">
        <ModalHeader>
          <ModalTitle className="flex items-center gap-2">
            <Sparkle className="h-5 w-5 text-clad-accent" weight="duotone" />
            Generate SEO with AI
          </ModalTitle>
          <ModalDescription>
            AI analyzes your profile, blocks, and current SEO — then writes
            optimized metadata. Review before saving.
          </ModalDescription>
        </ModalHeader>

        {step === "input" ? (
          <div className="grid gap-4">
            <div>
              <label
                htmlFor="seo-instructions"
                className="text-sm font-medium text-clad-ink"
              >
                Custom instructions{" "}
                <span className="font-normal text-clad-ink-muted">(optional)</span>
              </label>
              <textarea
                id="seo-instructions"
                className="mt-2 min-h-24 w-full resize-y rounded-clad-md border border-clad-border bg-clad-surface px-3 py-2.5 text-sm leading-relaxed text-clad-ink placeholder:text-clad-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clad-accent/40"
                placeholder="e.g. Target freelance clients in Europe, emphasize portfolio and contact form"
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
            <p className="text-sm text-clad-ink-muted">Writing your SEO metadata…</p>
          </div>
        ) : null}

        {step === "preview" && suggestion ? (
          <div className="grid max-h-[50vh] gap-4 overflow-y-auto pr-1">
            <PreviewField label="Page title" value={suggestion.seoTitle} />
            <PreviewField label="Meta description" value={suggestion.seoDescription} />
            <PreviewField label="Keywords" value={suggestion.seoKeywords} />
            <PreviewField label="OG title" value={suggestion.ogTitle} />
            <PreviewField label="OG description" value={suggestion.ogDescription} />
            <PreviewField label="Twitter title" value={suggestion.twitterTitle} />
            <PreviewField
              label="Twitter description"
              value={suggestion.twitterDescription}
            />

            {suggestion.themeColor ? (
              <div className="flex items-center gap-3">
                <PreviewField label="Theme color" value={suggestion.themeColor} />
                <span
                  className="mt-4 h-8 w-8 shrink-0 rounded-clad-sm border border-clad-border"
                  style={{ backgroundColor: suggestion.themeColor }}
                  aria-hidden
                />
              </div>
            ) : null}

            <p className="text-xs text-clad-ink-muted">
              Save writes directly to your page — the form and preview update automatically.
            </p>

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
              <Button variant="secondary" size="sm" onClick={() => onOpenChange(false)}>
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
                onClick={() => onOpenChange(false)}
                disabled={updateProfile.isPending}
              >
                <Trash className="h-4 w-4" />
                Discard
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleRegenerate}
                disabled={updateProfile.isPending}
              >
                <ArrowsClockwise className="h-4 w-4" />
                Regenerate
              </Button>
              <Button
                size="sm"
                onClick={() => void handleSave()}
                disabled={updateProfile.isPending}
              >
                {updateProfile.isPending ? (
                  <CircleNotch className="h-4 w-4 animate-spin" />
                ) : (
                  "Save"
                )}
              </Button>
            </>
          ) : null}
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
