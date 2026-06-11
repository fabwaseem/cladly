"use client";

import { CircleNotch } from "@phosphor-icons/react";
import { useState } from "react";

import { BlockIcon } from "@/components/dashboard/blocks/block-icon";
import {
  BannerEditor,
  ButtonEditor,
  CalendarEditor,
  ContactEditor,
  CountdownEditor,
  DividerEditor,
  DownloadEditor,
  ImageEditor,
  MapEditor,
  MusicEditor,
  NewsletterEditor,
  ProductEditor,
  QuoteEditor,
  StatsEditor,
  TextEditor,
  VideoEditor,
} from "@/components/dashboard/blocks/editors/basic-editors";
import {
  ButtonGroupEditor,
  LinkGroupEditor,
  linkGroupToDraft,
  linkGroupToInput,
  type LinkGroupDraft,
} from "@/components/dashboard/blocks/editors/group-editors";
import {
  LinkEditor,
  linkToDraft,
  linkToInput,
  type LinkDraft,
} from "@/components/dashboard/blocks/editors/link-editor";
import {
  FaqEditor,
  GalleryEditor,
  SocialEditor,
  socialToDraft,
  type SocialDraft,
} from "@/components/dashboard/blocks/editors/list-editors";
import { Button } from "@/components/ui/button";
import {
  Modal,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal";
import type { BlockDto } from "@/lib/api/types";
import { getBlockMeta } from "@/lib/blocks/registry";
import type {
  BannerBlockConfig,
  BlockType,
  ButtonBlockConfig,
  ButtonGroupBlockConfig,
  CalendarBlockConfig,
  ContactBlockConfig,
  CountdownBlockConfig,
  DividerBlockConfig,
  DownloadBlockConfig,
  FaqBlockConfig,
  GalleryBlockConfig,
  ImageBlockConfig,
  LinkBlockConfig,
  LinkGroupBlockConfig,
  MapBlockConfig,
  MusicBlockConfig,
  NewsletterBlockConfig,
  ProductBlockConfig,
  QuoteBlockConfig,
  SocialBlockConfig,
  StatsBlockConfig,
  TextBlockConfig,
  VideoBlockConfig,
} from "@/lib/blocks/types";
import { useCreateBlock, useUpdateBlock } from "@/lib/hooks/use-profile";
import { toast } from "@/lib/toast";
import { blockConfigSchemas } from "@/lib/validations/blocks";

export type BlockEditorState =
  | { mode: "create"; type: BlockType }
  | { mode: "edit"; block: BlockDto };

type BlockEditorModalProps = {
  state: BlockEditorState | null;
  onClose: () => void;
};

function isoToLocalInput(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function makeDraft(state: BlockEditorState): unknown {
  const type = state.mode === "create" ? state.type : state.block.type;
  const config = state.mode === "edit" ? state.block.config : undefined;

  switch (type) {
    case "link":
      return linkToDraft(config as LinkBlockConfig | undefined);
    case "linkGroup":
      return linkGroupToDraft(config as LinkGroupBlockConfig | undefined);
    case "social":
      return socialToDraft(config as SocialBlockConfig | undefined);
    case "countdown": {
      const base = (config ??
        getBlockMeta("countdown").defaultConfig) as CountdownBlockConfig;
      return {
        ...base,
        targetDate: base.targetDate ? isoToLocalInput(base.targetDate) : "",
      };
    }
    default:
      return structuredClone(config ?? getBlockMeta(type).defaultConfig);
  }
}

function draftToInput(type: BlockType, draft: unknown): unknown {
  if (type === "link") {
    return linkToInput(draft as LinkDraft);
  }

  if (type === "linkGroup") {
    return linkGroupToInput(draft as LinkGroupDraft);
  }

  if (type === "countdown") {
    const value = draft as CountdownBlockConfig;
    const parsed = Date.parse(value.targetDate);
    return {
      ...value,
      targetDate: Number.isNaN(parsed)
        ? value.targetDate
        : new Date(parsed).toISOString(),
    };
  }

  return draft;
}

export function BlockEditorModal({ state, onClose }: BlockEditorModalProps) {
  const createBlock = useCreateBlock();
  const updateBlock = useUpdateBlock();
  const [draft, setDraft] = useState<unknown>(null);
  const [error, setError] = useState<string | null>(null);

  // Re-seed the draft during render whenever a different block/type is opened.
  const [seededState, setSeededState] = useState<BlockEditorState | null>(null);
  if (state !== seededState) {
    setSeededState(state);
    setDraft(state ? makeDraft(state) : null);
    setError(null);
  }

  if (!state) return null;

  const type = state.mode === "create" ? state.type : state.block.type;
  const meta = getBlockMeta(type);
  const pending = createBlock.isPending || updateBlock.isPending;

  async function handleSave() {
    if (!state) return;
    setError(null);

    const input = draftToInput(type, draft);
    const parsed = blockConfigSchemas[type].safeParse(input);

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the block settings");
      return;
    }

    try {
      if (state.mode === "create") {
        await createBlock.mutateAsync({ type, config: input } as Parameters<
          typeof createBlock.mutateAsync
        >[0]);
        toast.success(`${meta.name} block added`);
      } else {
        await updateBlock.mutateAsync({
          id: state.block.id,
          input: { config: input },
        });
        toast.success(`${meta.name} block updated`);
      }
      onClose();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not save block";
      setError(message);
      toast.error(message);
    }
  }

  function renderEditor() {
    if (draft === null) return null;
    const update = (next: unknown) => setDraft(next);

    switch (type) {
      case "link":
        return <LinkEditor value={draft as LinkDraft} onChange={update} />;
      case "linkGroup":
        return <LinkGroupEditor value={draft as LinkGroupDraft} onChange={update} />;
      case "button":
        return <ButtonEditor value={draft as ButtonBlockConfig} onChange={update} />;
      case "buttonGroup":
        return <ButtonGroupEditor value={draft as ButtonGroupBlockConfig} onChange={update} />;
      case "text":
        return <TextEditor value={draft as TextBlockConfig} onChange={update} />;
      case "image":
        return <ImageEditor value={draft as ImageBlockConfig} onChange={update} />;
      case "divider":
        return <DividerEditor value={draft as DividerBlockConfig} onChange={update} />;
      case "gallery":
        return <GalleryEditor value={draft as GalleryBlockConfig} onChange={update} />;
      case "video":
        return <VideoEditor value={draft as VideoBlockConfig} onChange={update} />;
      case "music":
        return <MusicEditor value={draft as MusicBlockConfig} onChange={update} />;
      case "map":
        return <MapEditor value={draft as MapBlockConfig} onChange={update} />;
      case "product":
        return <ProductEditor value={draft as ProductBlockConfig} onChange={update} />;
      case "calendar":
        return <CalendarEditor value={draft as CalendarBlockConfig} onChange={update} />;
      case "social":
        return <SocialEditor value={draft as SocialDraft} onChange={update} />;
      case "faq":
        return <FaqEditor value={draft as FaqBlockConfig} onChange={update} />;
      case "countdown":
        return <CountdownEditor value={draft as CountdownBlockConfig} onChange={update} />;
      case "newsletter":
        return <NewsletterEditor value={draft as NewsletterBlockConfig} onChange={update} />;
      case "contact":
        return <ContactEditor value={draft as ContactBlockConfig} onChange={update} />;
      case "banner":
        return <BannerEditor value={draft as BannerBlockConfig} onChange={update} />;
      case "quote":
        return <QuoteEditor value={draft as QuoteBlockConfig} onChange={update} />;
      case "stats":
        return <StatsEditor value={draft as StatsBlockConfig} onChange={update} />;
      case "download":
        return <DownloadEditor value={draft as DownloadBlockConfig} onChange={update} />;
      default:
        return null;
    }
  }

  return (
    <Modal open onOpenChange={(open) => (!open ? onClose() : undefined)}>
      <ModalContent className="flex max-h-[85vh] flex-col overflow-visible">
        <ModalHeader>
          <ModalTitle className="flex items-center gap-2.5">
            <BlockIcon type={type} className="h-8 w-8" iconClassName="h-4 w-4" />
            {state.mode === "create" ? `Add ${meta.name}` : `Edit ${meta.name}`}
          </ModalTitle>
        </ModalHeader>

        <div className="min-h-0 flex-1 overflow-y-auto scrollbar-none">
          {renderEditor()}
          {error ? <p className="mt-4 text-sm text-clad-error">{error}</p> : null}
        </div>

        <ModalFooter>
          <Button variant="ghost" size="sm" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleSave} disabled={pending}>
            {pending ? (
              <CircleNotch className="h-4 w-4 animate-spin" />
            ) : state.mode === "create" ? (
              "Add block"
            ) : (
              "Save changes"
            )}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
