"use client";

import { BlockIcon } from "@/components/dashboard/blocks/block-icon";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal";
import { BLOCK_CATEGORIES, BLOCK_METAS } from "@/lib/blocks/registry";
import type { BlockDto } from "@/lib/api/types";
import type { BlockType } from "@/lib/blocks/types";
import { usePlanGate } from "@/components/dashboard/plan-provider";
import { cn } from "@/lib/utils";

const PRO_BLOCK_TYPES = new Set<BlockType>(["newsletter", "contact"]);

type AddBlockModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  blocks: BlockDto[];
  onPick: (type: BlockType) => void;
};

export function AddBlockModal({
  open,
  onOpenChange,
  blocks,
  onPick,
}: AddBlockModalProps) {
  const { requireFeature } = usePlanGate();
  const countByType = blocks.reduce<Record<string, number>>((acc, block) => {
    acc[block.type] = (acc[block.type] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-h-[85vh] max-w-xl gap-5 overflow-y-auto">
        <ModalHeader>
          <ModalTitle>Add a block</ModalTitle>
        </ModalHeader>

        <div className="space-y-5">
          {BLOCK_CATEGORIES.map((category) => {
            const metas = BLOCK_METAS.filter(
              (meta) => meta.category === category.id,
            );
            if (metas.length === 0) return null;

            return (
              <div key={category.id}>
                <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-clad-ink-muted">
                  {category.label}
                </h3>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {metas.map((meta) => {
                    const atCap =
                      meta.maxPerProfile !== undefined &&
                      (countByType[meta.type] ?? 0) >= meta.maxPerProfile;

                    return (
                      <button
                        key={meta.type}
                        type="button"
                        disabled={atCap}
                        onClick={() => {
                          if (PRO_BLOCK_TYPES.has(meta.type)) {
                            const feature =
                              meta.type === "newsletter"
                                ? "newsletterBlock"
                                : "contactBlock";
                            if (
                              !requireFeature(feature, {
                                title: "Email capture is a Pro feature",
                                description:
                                  "Upgrade to Pro to add newsletter and contact form blocks.",
                              })
                            ) {
                              return;
                            }
                          }
                          onPick(meta.type);
                          onOpenChange(false);
                        }}
                        title={atCap ? "Already on your page" : meta.description}
                        className={cn(
                          "flex flex-col items-start gap-2.5 rounded-clad-lg border border-clad-border bg-clad-surface p-3.5 text-left shadow-[0_1px_3px_var(--clad-shadow-layer)] transition-all",
                          atCap
                            ? "cursor-not-allowed opacity-45"
                            : "cursor-pointer hover:-translate-y-0.5 hover:border-clad-accent/40 hover:shadow-[0_8px_24px_var(--clad-shadow-layer)]",
                        )}
                      >
                        <BlockIcon type={meta.type} />
                        <span>
                          <span className="block text-sm font-semibold text-clad-ink">
                            {meta.name}
                            {atCap ? (
                              <span className="ml-1.5 text-[10px] font-medium text-clad-ink-muted">
                                Added
                              </span>
                            ) : null}
                          </span>
                          <span className="mt-0.5 block text-xs leading-snug text-clad-ink-muted">
                            {meta.description}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </ModalContent>
    </Modal>
  );
}
