"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";

import { AiGeneratePanel } from "@/components/dashboard/skin-customizer/ai-generate-panel";
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal";
import type { ProfileDto } from "@/lib/api/types";
import { PROFILE_QUERY_KEY } from "@/lib/hooks/use-profile";
import { usePlan } from "@/lib/hooks/use-plan";
import type { UserSkinCustomization } from "@/lib/skins/tokens";
import { toast } from "@/lib/toast";

type AiSkinGenerateModalProps = {
  profile: ProfileDto;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function AiSkinGenerateModal({
  profile,
  open,
  onOpenChange,
}: AiSkinGenerateModalProps) {
  const queryClient = useQueryClient();
  const { aiEnabled, canUse, canAffordAi } = usePlan();
  const [panelKey, setPanelKey] = useState(0);

  const canUseAi = aiEnabled && canUse("aiSkin") && canAffordAi("aiSkin");

  const resetPanel = useCallback(() => {
    setPanelKey((key) => key + 1);
  }, []);

  function handleOpenChange(next: boolean) {
    if (!next) {
      resetPanel();
    }
    onOpenChange(next);
  }

  async function handleGenerated(tokens: UserSkinCustomization) {
    const response = await fetch("/api/skins/customize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        profileId: profile.id,
        baseSkinId: profile.baseSkinId,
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

    const data = (await response.json()) as {
      profile?: ProfileDto;
      customization?: { name: string };
    };

    if (data.profile) {
      queryClient.setQueryData(PROFILE_QUERY_KEY, { profile: data.profile });
    } else {
      await queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
    }

    const skinName = data.customization?.name ?? "Custom skin";
    toast.success(`${skinName} applied`);
    handleOpenChange(false);
  }

  if (!aiEnabled) return null;

  return (
    <Modal open={open} onOpenChange={handleOpenChange}>
      <ModalContent className="max-w-lg">
        <ModalHeader>
          <ModalTitle>Generate with AI</ModalTitle>
          <ModalDescription>
            Describe your vibe — colors, fonts, layout, and background generated
            in seconds, then saved and applied to your page.
          </ModalDescription>
        </ModalHeader>

        <AiGeneratePanel
          key={panelKey}
          skinId={profile.baseSkinId}
          disabled={!canUseAi}
          embedded
          autoApply
          onGenerated={(tokens) => handleGenerated(tokens)}
        />
      </ModalContent>
    </Modal>
  );
}
