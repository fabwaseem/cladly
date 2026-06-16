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
  Copy,
  DotsSixVertical,
  DotsThreeVertical,
  Eye,
  EyeSlash,
  GearSix,
  Plus,
  Trash,
} from "@phosphor-icons/react";
import { useEffect, useState } from "react";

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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { BlockDto } from "@/lib/api/types";
import {
  blockDisplayTitle,
  blockSummary,
  getBlockMeta,
  MAX_BLOCKS,
} from "@/lib/blocks/registry";
import {
  useCreateBlock,
  useDeleteBlock,
  useReorderBlocks,
  useUpdateBlock,
} from "@/lib/hooks/use-profile";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import type { CreateBlockInput } from "@/lib/validations/blocks";

function BlockCardContent({
  block,
  onEdit,
  onDuplicate,
  isDuplicating,
  disableDuplicate,
  dragHandle,
  isDragging = false,
}: {
  block: BlockDto;
  onEdit: (block: BlockDto) => void;
  onDuplicate: () => void;
  isDuplicating: boolean;
  disableDuplicate: boolean;
  dragHandle: React.ReactNode;
  isDragging?: boolean;
}) {
  const updateBlock = useUpdateBlock();
  const deleteBlock = useDeleteBlock();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const meta = getBlockMeta(block.type);
  const title = blockDisplayTitle(block);
  const summary = blockSummary(block);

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
        className={cn(
          "flex items-center gap-3 rounded-clad-lg border border-clad-border bg-clad-surface p-3.5 shadow-[0_1px_3px_var(--clad-shadow-layer)] transition-[opacity,box-shadow]",
          !block.enabled && "opacity-55",
          isDragging &&
            "shadow-[0_12px_40px_var(--clad-shadow-layer)] ring-2 ring-clad-accent/25",
        )}
      >
        {dragHandle}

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

        <div className="flex shrink-0 items-center">
          <DropdownMenu>
            <DropdownMenuTrigger
              disabled={isDuplicating}
              aria-label={`Actions for ${title}`}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-clad-ink-muted transition-colors outline-none hover:bg-clad-surface-2 hover:text-clad-ink focus-visible:ring-4 focus-visible:ring-clad-accent/15 disabled:cursor-not-allowed disabled:opacity-50 data-[state=open]:bg-clad-surface-2 data-[state=open]:text-clad-ink"
            >
              {isDuplicating ? (
                <CircleNotch className="h-4.5 w-4.5 animate-spin" />
              ) : (
                <DotsThreeVertical className="h-4.5 w-4.5" weight="bold" />
              )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuGroup>
                <DropdownMenuItem
                  disabled={updateBlock.isPending}
                  onClick={() => void handleToggle()}
                >
                  {block.enabled ? (
                    <EyeSlash className="h-4 w-4 shrink-0" weight="duotone" />
                  ) : (
                    <Eye className="h-4 w-4 shrink-0" weight="duotone" />
                  )}
                  {block.enabled ? "Hide on page" : "Show on page"}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEdit(block)}>
                  <GearSix className="h-4 w-4 shrink-0" weight="duotone" />
                  Edit block
                </DropdownMenuItem>
                <DropdownMenuItem
                  disabled={disableDuplicate || isDuplicating}
                  onClick={() => void onDuplicate()}
                >
                  <Copy className="h-4 w-4 shrink-0" weight="duotone" />
                  Duplicate
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem
                  destructive
                  disabled={deleteBlock.isPending}
                  onClick={() => setDeleteOpen(true)}
                >
                  <Trash className="h-4 w-4 shrink-0" weight="duotone" />
                  Delete block
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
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

function StaticBlockCard({
  block,
  onEdit,
  onDuplicate,
  isDuplicating,
  disableDuplicate,
}: {
  block: BlockDto;
  onEdit: (block: BlockDto) => void;
  onDuplicate: () => void;
  isDuplicating: boolean;
  disableDuplicate: boolean;
}) {
  const title = blockDisplayTitle(block);

  return (
    <BlockCardContent
      block={block}
      onEdit={onEdit}
      onDuplicate={onDuplicate}
      isDuplicating={isDuplicating}
      disableDuplicate={disableDuplicate}
      dragHandle={
        <button
          type="button"
          className="flex shrink-0 cursor-grab items-center justify-center rounded-clad-md p-1 text-clad-ink-muted"
          aria-label={`Reorder ${title}`}
          tabIndex={-1}
          aria-hidden
        >
          <DotsSixVertical className="size-5" weight="bold" />
        </button>
      }
    />
  );
}

function SortableBlockCard({
  block,
  onEdit,
  onDuplicate,
  isDuplicating,
  disableDuplicate,
}: {
  block: BlockDto;
  onEdit: (block: BlockDto) => void;
  onDuplicate: () => void;
  isDuplicating: boolean;
  disableDuplicate: boolean;
}) {
  const title = blockDisplayTitle(block);
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.id });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={cn(isDragging && "relative z-20")}
    >
      <BlockCardContent
        block={block}
        onEdit={onEdit}
        onDuplicate={onDuplicate}
        isDuplicating={isDuplicating}
        disableDuplicate={disableDuplicate}
        isDragging={isDragging}
        dragHandle={
          <button
            type="button"
            className="flex shrink-0 cursor-grab touch-none items-center justify-center rounded-clad-md p-1 text-clad-ink-muted transition-colors hover:bg-clad-surface-2 hover:text-clad-ink active:cursor-grabbing"
            aria-label={`Reorder ${title}`}
            {...attributes}
            {...listeners}
          >
            <DotsSixVertical className="size-5" weight="bold" />
          </button>
        }
      />
    </div>
  );
}

function blockCardProps(
  block: BlockDto,
  onEdit: (block: BlockDto) => void,
  handleDuplicate: (block: BlockDto) => void,
  duplicatingId: string | null,
  atBlockLimit: boolean,
) {
  return {
    block,
    onEdit,
    onDuplicate: () => void handleDuplicate(block),
    isDuplicating: duplicatingId === block.id,
    disableDuplicate:
      atBlockLimit || (duplicatingId !== null && duplicatingId !== block.id),
  };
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
  const createBlock = useCreateBlock();
  const reorderBlocks = useReorderBlocks();
  const updateBlock = useUpdateBlock();
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);
  const [sortableReady, setSortableReady] = useState(false);
  const [orderedBlocks, setOrderedBlocks] = useState(blocks);
  const atBlockLimit = orderedBlocks.length >= MAX_BLOCKS;

  useEffect(() => {
    setSortableReady(true);
  }, []);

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

  async function handleDuplicate(block: BlockDto) {
    if (duplicatingId || atBlockLimit) return;

    setDuplicatingId(block.id);
    try {
      const { block: created } = await createBlock.mutateAsync({
        type: block.type,
        config: block.config,
      } as CreateBlockInput);

      if (!block.enabled) {
        await updateBlock.mutateAsync({
          id: created.id,
          input: { enabled: false },
        });
      }

      const ids = orderedBlocks.map((item) => item.id);
      const index = ids.indexOf(block.id);
      ids.splice(index + 1, 0, created.id);
      await reorderBlocks.mutateAsync(ids);
      toast.success("Block duplicated");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not duplicate block",
      );
    } finally {
      setDuplicatingId(null);
    }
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

  if (!sortableReady) {
    return (
      <div className="flex flex-col gap-3">
        {orderedBlocks.map((block) => (
          <StaticBlockCard
            key={block.id}
            {...blockCardProps(block, onEdit, handleDuplicate, duplicatingId, atBlockLimit)}
          />
        ))}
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
            <SortableBlockCard
              key={block.id}
              {...blockCardProps(block, onEdit, handleDuplicate, duplicatingId, atBlockLimit)}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
