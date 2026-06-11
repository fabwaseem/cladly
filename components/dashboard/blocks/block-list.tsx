"use client";

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  CircleNotch,
  DotsSixVertical,
  GearSix,
  Plus,
  Trash,
} from "@phosphor-icons/react";
import { useState } from "react";

import { BlockIcon } from "@/components/dashboard/blocks/block-icon";
import {
  AlertModal,
  AlertModalAction,
  AlertModalCancel,
  AlertModalContent,
  AlertModalDescription,
  AlertModalFooter,
  AlertModalHeader,
  AlertModalTitle,
} from "@/components/ui/alert-modal";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { BlockDto } from "@/lib/api/types";
import {
  blockDisplayTitle,
  blockSummary,
  getBlockMeta,
} from "@/lib/blocks/registry";
import {
  useDeleteBlock,
  useReorderBlocks,
  useUpdateBlock,
} from "@/lib/hooks/use-profile";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

function BlockCard({
  block,
  onEdit,
}: {
  block: BlockDto;
  onEdit: (block: BlockDto) => void;
}) {
  const updateBlock = useUpdateBlock();
  const deleteBlock = useDeleteBlock();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const meta = getBlockMeta(block.type);
  const title = blockDisplayTitle(block);
  const summary = blockSummary(block);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.id });

  const sortableStyle = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  async function handleToggle() {
    try {
      await updateBlock.mutateAsync({
        id: block.id,
        input: { enabled: !block.enabled },
      });
      toast.success(block.enabled ? "Block hidden" : "Block visible");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update block",
      );
    }
  }

  async function handleDelete() {
    try {
      await deleteBlock.mutateAsync(block.id);
      setDeleteOpen(false);
      toast.success("Block removed");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete block",
      );
    }
  }

  return (
    <>
      <div
        ref={setNodeRef}
        style={sortableStyle}
        className={cn(isDragging && "relative z-20")}
      >
        <div
          className={cn(
            "flex items-center gap-3 rounded-clad-lg border border-clad-border bg-clad-surface p-3.5 shadow-[0_1px_3px_var(--clad-shadow-layer)] transition-[opacity,box-shadow]",
            !block.enabled && "opacity-55",
            isDragging &&
              "shadow-[0_12px_40px_var(--clad-shadow-layer)] ring-2 ring-clad-accent/25",
          )}
        >
          <button
            type="button"
            className="flex shrink-0 cursor-grab touch-none items-center justify-center rounded-clad-md p-1 text-clad-ink-muted transition-colors hover:bg-clad-surface-2 hover:text-clad-ink active:cursor-grabbing"
            aria-label={`Reorder ${title}`}
            {...attributes}
            {...listeners}
          >
            <DotsSixVertical className="size-5" weight="bold" />
          </button>

          <BlockIcon type={block.type} />

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-clad-ink sm:text-[15px]">
              {title}
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-clad-ink-muted">
              <span className="shrink-0 font-medium">{meta.name}</span>
              {summary ? (
                <>
                  <span aria-hidden>·</span>
                  <span className="truncate font-mono text-[11px]">
                    {summary}
                  </span>
                </>
              ) : null}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <Switch
              checked={block.enabled}
              onCheckedChange={() => void handleToggle()}
              disabled={updateBlock.isPending}
              aria-label={`Toggle ${title}`}
            />
            <button
              type="button"
              onClick={() => onEdit(block)}
              aria-label={`Edit ${title}`}
              className="cursor-pointer rounded-full p-1.5 text-clad-ink-muted transition-colors hover:bg-clad-surface-2 hover:text-clad-ink"
            >
              <GearSix className="h-4.5 w-4.5" weight="duotone" />
            </button>
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              disabled={deleteBlock.isPending}
              aria-label={`Delete ${title}`}
              className="cursor-pointer rounded-full p-1.5 text-clad-ink-muted transition-colors hover:bg-clad-error/10 hover:text-clad-error"
            >
              <Trash className="h-4.5 w-4.5" weight="duotone" />
            </button>
          </div>
        </div>
      </div>

      <AlertModal open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertModalContent>
          <AlertModalHeader>
            <AlertModalTitle>Delete block?</AlertModalTitle>
            <AlertModalDescription>
              This will remove{" "}
              <span className="font-medium text-clad-ink">{title}</span> from
              your page. This cannot be undone.
            </AlertModalDescription>
          </AlertModalHeader>
          <AlertModalFooter>
            <AlertModalCancel disabled={deleteBlock.isPending}>
              Cancel
            </AlertModalCancel>
            <AlertModalAction
              destructive
              disabled={deleteBlock.isPending}
              onClick={() => void handleDelete()}
            >
              {deleteBlock.isPending ? (
                <CircleNotch className="size-4 animate-spin" />
              ) : (
                "Delete block"
              )}
            </AlertModalAction>
          </AlertModalFooter>
        </AlertModalContent>
      </AlertModal>
    </>
  );
}

export function BlockList({
  blocks,
  onEdit,
  onStartAdding,
}: {
  blocks: BlockDto[];
  onEdit: (block: BlockDto) => void;
  onStartAdding: () => void;
}) {
  const reorderBlocks = useReorderBlocks();
  const [orderedBlocks, setOrderedBlocks] = useState(blocks);

  // Sync server order into local drag state during render (avoids an
  // effect-driven double render after each refetch).
  const [prevBlocks, setPrevBlocks] = useState(blocks);
  if (blocks !== prevBlocks) {
    setPrevBlocks(blocks);
    setOrderedBlocks(blocks);
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) {
      return;
    }

    setOrderedBlocks((items) => {
      const oldIndex = items.findIndex((item) => item.id === active.id);
      const newIndex = items.findIndex((item) => item.id === over.id);
      const next = arrayMove(items, oldIndex, newIndex);
      reorderBlocks.mutate(next.map((item) => item.id));
      return next;
    });
  }

  if (orderedBlocks.length === 0) {
    return (
      <div className="rounded-clad-lg border border-dashed border-clad-border-strong bg-clad-surface/60 p-10 text-center">
        <p className="font-display text-lg font-bold text-clad-ink">
          No blocks yet
        </p>
        <p className="mx-auto mt-2 max-w-xs text-sm text-clad-ink-muted">
          Add links, text, a portfolio, a contact form, and more.
        </p>
        <Button className="mt-6" onClick={onStartAdding}>
          <Plus className="h-4 w-4" weight="bold" />
          Add your first block
        </Button>
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={orderedBlocks.map((block) => block.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex flex-col gap-3">
          {orderedBlocks.map((block) => (
            <BlockCard key={block.id} block={block} onEdit={onEdit} />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
