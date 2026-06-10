"use client";

import {
  ArrowDown,
  ArrowUp,
  Check,
  CircleNotch,
  PencilSimple,
  Plus,
  ToggleLeft,
  ToggleRight,
  Trash,
  X,
} from "@phosphor-icons/react";
import { useState } from "react";

import { PhonePreview } from "@/components/dashboard/phone-preview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { LinkDto, ProfileDto } from "@/lib/api/types";
import {
  useCreateLink,
  useDeleteLink,
  useReorderLinks,
  useUpdateLink,
} from "@/lib/hooks/use-profile";
import { createLinkSchema } from "@/lib/validations/profile";
import { cn } from "@/lib/utils";

type LinksViewProps = {
  profile: ProfileDto;
};

function AddLinkForm({ onDone }: { onDone: () => void }) {
  const createLink = useCreateLink();
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleAdd() {
    setError(null);

    const parsed = createLinkSchema.safeParse({ title, url });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the link details");
      return;
    }

    try {
      await createLink.mutateAsync({ title, url });
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add link");
    }
  }

  return (
    <Card className="border-clad-accent/30 p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Title (e.g. Portfolio)"
          autoFocus
        />
        <Input
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder="URL (e.g. yoursite.com)"
        />
      </div>

      {error ? <p className="mt-3 text-sm text-clad-error">{error}</p> : null}

      <div className="mt-4 flex gap-2">
        <Button size="sm" onClick={handleAdd} disabled={createLink.isPending}>
          {createLink.isPending ? (
            <CircleNotch className="h-4 w-4 animate-spin" />
          ) : (
            "Add link"
          )}
        </Button>
        <Button size="sm" variant="ghost" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </Card>
  );
}

function LinkCard({
  link,
  index,
  total,
  onMove,
}: {
  link: LinkDto;
  index: number;
  total: number;
  onMove: (index: number, direction: -1 | 1) => void;
}) {
  const updateLink = useUpdateLink();
  const deleteLink = useDeleteLink();

  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(link.title);
  const [url, setUrl] = useState(link.url);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    setError(null);

    try {
      await updateLink.mutateAsync({ id: link.id, input: { title, url } });
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save link");
    }
  }

  async function handleToggle() {
    await updateLink.mutateAsync({
      id: link.id,
      input: { enabled: !link.enabled },
    });
  }

  async function handleDelete() {
    await deleteLink.mutateAsync(link.id);
  }

  return (
    <Card className={cn("p-4 transition-opacity", !link.enabled && "opacity-55")}>
      <div className="flex items-center gap-3">
        <div className="flex flex-col gap-0.5">
          <button
            type="button"
            onClick={() => onMove(index, -1)}
            disabled={index === 0}
            className="text-clad-ink-muted transition-colors hover:text-clad-ink disabled:opacity-30"
            aria-label={`Move ${link.title} up`}
          >
            <ArrowUp className="h-4 w-4" weight="bold" />
          </button>
          <button
            type="button"
            onClick={() => onMove(index, 1)}
            disabled={index === total - 1}
            className="text-clad-ink-muted transition-colors hover:text-clad-ink disabled:opacity-30"
            aria-label={`Move ${link.title} down`}
          >
            <ArrowDown className="h-4 w-4" weight="bold" />
          </button>
        </div>

        {editing ? (
          <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-2">
            <Input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="h-10"
            />
            <Input
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              className="h-10 font-mono text-xs"
            />
          </div>
        ) : (
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-medium text-clad-ink">{link.title}</p>
              {!link.enabled ? <Badge variant="draft">Hidden</Badge> : null}
            </div>
            <p className="mt-0.5 truncate font-mono text-xs text-clad-ink-muted">
              {link.url}
            </p>
          </div>
        )}

        <div className="hidden text-right sm:block">
          <p className="font-mono text-[11px] uppercase tracking-widest text-clad-ink-muted">
            Clicks
          </p>
          <p className="font-display text-lg font-bold text-clad-ink">{link.clicks}</p>
        </div>

        <div className="flex items-center gap-1.5">
          {editing ? (
            <>
              <button
                type="button"
                onClick={handleSave}
                disabled={updateLink.isPending}
                className="text-clad-success transition-colors hover:opacity-80"
                aria-label="Save link"
              >
                <Check className="h-5 w-5" weight="bold" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setTitle(link.title);
                  setUrl(link.url);
                  setError(null);
                  setEditing(false);
                }}
                className="text-clad-ink-muted transition-colors hover:text-clad-ink"
                aria-label="Cancel edit"
              >
                <X className="h-5 w-5" weight="bold" />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="text-clad-ink-muted transition-colors hover:text-clad-ink"
                aria-label={`Edit ${link.title}`}
              >
                <PencilSimple className="h-4.5 w-4.5" weight="duotone" />
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleteLink.isPending}
                className="text-clad-ink-muted transition-colors hover:text-clad-error"
                aria-label={`Delete ${link.title}`}
              >
                <Trash className="h-4.5 w-4.5" weight="duotone" />
              </button>
              <button
                type="button"
                onClick={handleToggle}
                disabled={updateLink.isPending}
                className={cn(
                  "transition-colors",
                  link.enabled ? "text-clad-accent" : "text-clad-ink-muted",
                )}
                aria-label={`Toggle ${link.title}`}
              >
                {link.enabled ? (
                  <ToggleRight className="h-6 w-6" weight="duotone" />
                ) : (
                  <ToggleLeft className="h-6 w-6" weight="duotone" />
                )}
              </button>
            </>
          )}
        </div>
      </div>

      {error ? <p className="mt-2 text-sm text-clad-error">{error}</p> : null}
    </Card>
  );
}

export function LinksView({ profile }: LinksViewProps) {
  const reorderLinks = useReorderLinks();
  const [adding, setAdding] = useState(false);

  const links = profile.links;

  function handleMove(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= links.length) return;

    const ids = links.map((link) => link.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    reorderLinks.mutate(ids);
  }

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_280px]">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-clad-copper">
              Link slots
            </p>
            <p className="mt-1 text-sm text-clad-ink-muted">
              Reorder with the arrows · toggle to hide without deleting.
            </p>
          </div>
          {!adding ? (
            <Button size="sm" onClick={() => setAdding(true)}>
              <Plus className="h-4 w-4" weight="bold" />
              Add link
            </Button>
          ) : null}
        </div>

        {adding ? <AddLinkForm onDone={() => setAdding(false)} /> : null}

        {links.length === 0 && !adding ? (
          <Card className="p-10 text-center">
            <p className="font-display text-lg font-bold text-clad-ink">
              No links yet
            </p>
            <p className="mx-auto mt-2 max-w-xs text-sm text-clad-ink-muted">
              Add your first link — portfolio, socials, booking, anything.
            </p>
            <Button className="mt-6" onClick={() => setAdding(true)}>
              <Plus className="h-4 w-4" weight="bold" />
              Add your first link
            </Button>
          </Card>
        ) : (
          <div className="space-y-3">
            {links.map((link, index) => (
              <LinkCard
                key={link.id}
                link={link}
                index={index}
                total={links.length}
                onMove={handleMove}
              />
            ))}
          </div>
        )}
      </div>

      <div className="hidden xl:block">
        <Card className="p-4 clad-hero-glow xl:sticky xl:top-24">
          <p className="mb-3 text-center font-mono text-[10px] uppercase tracking-widest text-clad-ink-muted">
            Live preview
          </p>
          <PhonePreview profile={profile} compact />
        </Card>
      </div>
    </div>
  );
}
