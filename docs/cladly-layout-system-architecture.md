# Cladly — Robust Layout System Architecture
## Drag, Resize, Bento Grid, Multi-Layout Support

---

## The Problem In One Sentence

Every skin is currently a hardcoded single-column stack. The layout isn't a data structure — it's JSX. You can't customize what you can't serialize.

The fix: **make layout a first-class JSON document** that gets persisted, rendered, and edited independently of the skin's visual tokens.

---

## Library Decision: `react-grid-layout` (RGL)

### Why NOT pure CSS Grid (native)
Native CSS Grid has no drag/resize interaction layer. You'd have to build all of that from scratch — hit testing, ghost placement, collision detection, snap-to-grid math, resize handles. That's 3–6 months of work to match what a library does in a week.

### Why NOT dnd-kit alone
dnd-kit is excellent for Kanban / sortable lists. It's a **movement** primitive, not a **placement** primitive. It doesn't give you x/y grid coordinates, column spans, or row spans. You'd combine it with a positioning layer and you're basically rebuilding RGL.

### Why react-grid-layout ✓

| Feature | Matters for Cladly |
|---|---|
| Grid items as `{i, x, y, w, h}` JSON | Persist layout to DB as plain array |
| Drag to reposition | Core user feature |
| Resize handles | Core user feature |
| Collision detection + auto-compaction | Items don't overlap |
| Serialization-ready layout state | Trivial to save/restore |
| Pluggable children — doesn't care what's inside | Each block renders your components |
| Responsive breakpoints (lg/sm) | Mobile fallback layout |
| Actively maintained, 23k GitHub stars | Safe long-term dependency |

### One trade-off to know
RGL uses absolute positioning under the hood, not native CSS Grid. The layout math is in JS, not CSS. This means slightly more JS overhead vs. a CSS-only grid, but it's imperceptible at the scale of a link-in-bio page (10–20 blocks max).

---

## Architecture Overview

```
LayoutDocument (JSON)
  └── blocks[]
        └── { id, type, gridPosition: {x,y,w,h}, blockData }

                    ↓  editor              ↓  viewer

<LayoutEditor>                     <LayoutRenderer>
  react-grid-layout                  reads LayoutDocument
  isDraggable=true                   renders static grid
  isResizable=true                   SSR-safe, no client JS
  onLayoutChange → save to DB        CSS Grid output (no RGL)
```

**Editor** = RGL (client, interactive, Pro users)
**Viewer** = pure CSS Grid (server, read-only, all users)

The viewer never ships RGL to visitors. Profiles load fast because it's just CSS.

---

## Part 1: The Layout Document Schema

```typescript
// lib/layout/types.ts

/** One cell in the grid */
export interface GridPosition {
  x: number;     // column index (0-based, out of 12)
  y: number;     // row index (0-based)
  w: number;     // column span (1–12)
  h: number;     // row span (1–N)
  
  // Mobile override — if absent, falls back to single-column stack
  mobileW?: number;
  mobileH?: number;
}

/** Every block type that can exist in a layout */
export type BlockType =
  | "link"          // a clickable link button
  | "social"        // social icon row
  | "header"        // name + avatar + bio
  | "text"          // free text / heading
  | "image"         // image card
  | "embed"         // YouTube, Spotify, SoundCloud iframe
  | "divider"       // visual separator
  | "spacer";       // invisible gap

/** A single block in the layout */
export interface LayoutBlock {
  id: string;                    // stable UUID, matches profile.links[].id
  type: BlockType;
  position: GridPosition;
  
  // Per-block style overrides (optional, inherits skin tokens otherwise)
  style?: {
    background?: string;         // override surface color for this block
    borderRadius?: string;       // override skin's --skin-block-radius
    colSpan?: "auto" | "full";   // shorthand: full = w:12
    size?: "sm" | "md" | "lg";   // affects internal text/icon size
  };
}

/** The full layout for a profile */
export interface LayoutDocument {
  version: number;               // schema version
  cols: number;                  // grid columns (default: 12)
  rowHeight: number;             // px per row unit (default: 60)
  gap: number;                   // gap between blocks in px (default: 12)
  
  blocks: LayoutBlock[];
  
  // Named preset slots
  presetId?: string;             // "single-col" | "bento" | "magazine" | "compact"
}
```

### The Grid Position explained

```
cols = 12  (like Bootstrap's 12-column grid)
rowHeight = 60px

A standard link button:    { x:0, y:0, w:12, h:1 }  → full width, 60px tall
A bento featured block:    { x:0, y:0, w:8,  h:3 }  → 2/3 width, 180px tall
A sidebar block:           { x:8, y:0, w:4,  h:3 }  → 1/3 width sidebar
A small icon card:         { x:0, y:3, w:4,  h:2 }  → 1/3 width, 120px tall
```

---

## Part 2: Layout Presets

Ship 5 presets users can start from. Each is just a `LayoutDocument` with preset positions.

```typescript
// lib/layout/presets.ts

/** Generate preset layouts from a profile's block IDs */
export function generatePreset(
  preset: "single-col" | "bento-3" | "bento-2" | "magazine" | "compact",
  blockIds: string[]
): LayoutDocument {
  
  if (preset === "single-col") {
    // Current behaviour — every block full width, stacked
    return {
      version: 1, cols: 12, rowHeight: 60, gap: 12,
      presetId: "single-col",
      blocks: blockIds.map((id, i) => ({
        id, type: "link",
        position: { x: 0, y: i, w: 12, h: 1 },
      })),
    };
  }

  if (preset === "bento-3") {
    // First block is large featured (2/3), second is tall sidebar (1/3)
    // Rest are 3-column grid below
    const [first, second, ...rest] = blockIds;
    return {
      version: 1, cols: 12, rowHeight: 60, gap: 12,
      presetId: "bento-3",
      blocks: [
        { id: first,  type: "link", position: { x: 0, y: 0, w: 8, h: 3 } },
        { id: second, type: "link", position: { x: 8, y: 0, w: 4, h: 3 } },
        ...rest.map((id, i) => ({
          id, type: "link" as BlockType,
          position: {
            x: (i % 3) * 4,
            y: 3 + Math.floor(i / 3) * 2,
            w: 4, h: 2,
          },
        })),
      ],
    };
  }

  if (preset === "magazine") {
    // 2-column editorial: left column tall links, right column 2 stacked
    return {
      version: 1, cols: 12, rowHeight: 60, gap: 12,
      presetId: "magazine",
      blocks: blockIds.map((id, i) => ({
        id, type: "link" as BlockType,
        position: i === 0
          ? { x: 0, y: 0, w: 7, h: 4 }       // big left feature
          : i <= 2
          ? { x: 7, y: (i - 1) * 2, w: 5, h: 2 } // two right stacks
          : { x: 0, y: 4 + (i - 3), w: 12, h: 1 }, // rest full-width below
      })),
    };
  }

  // fallback: single-col
  return generatePreset("single-col", blockIds);
}
```

---

## Part 3: The Layout Editor Component

This is the interactive drag/resize canvas. **Client component, Pro-gated.**

```tsx
// components/layout-editor/layout-editor.tsx
"use client";

import { useState, useCallback } from "react";
import ReactGridLayout, { Layout } from "react-grid-layout";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import type { LayoutDocument, LayoutBlock } from "@/lib/layout/types";
import { LayoutEditorBlock } from "./layout-editor-block";
import { LayoutToolbar } from "./layout-toolbar";

interface Props {
  document: LayoutDocument;
  onChange: (doc: LayoutDocument) => void;   // called on every drag/resize stop
  onSave: (doc: LayoutDocument) => void;     // called on explicit save
}

export function LayoutEditor({ document: doc, onChange, onSave }: Props) {
  const [layout, setLayout] = useState<Layout[]>(
    doc.blocks.map((b) => ({
      i: b.id,
      x: b.position.x,
      y: b.position.y,
      w: b.position.w,
      h: b.position.h,
      minW: 2,   // blocks can't be narrower than 2 cols
      minH: 1,
      maxH: 8,
    }))
  );

  const handleLayoutChange = useCallback(
    (newLayout: Layout[]) => {
      setLayout(newLayout);

      // Sync back to LayoutDocument
      const updatedBlocks = doc.blocks.map((block) => {
        const pos = newLayout.find((l) => l.i === block.id);
        if (!pos) return block;
        return {
          ...block,
          position: { ...block.position, x: pos.x, y: pos.y, w: pos.w, h: pos.h },
        };
      });

      onChange({ ...doc, blocks: updatedBlocks });
    },
    [doc, onChange]
  );

  return (
    <div className="flex flex-col gap-4">
      <LayoutToolbar
        doc={doc}
        onPresetSelect={(preset) => {/* apply preset */}}
        onSave={() => onSave({ ...doc })}
      />

      <div
        className="relative rounded-2xl border border-skin-border bg-skin-surface"
        style={{ padding: doc.gap }}
      >
        {/* Grid overlay — shows columns as guides while editing */}
        <GridGuide cols={doc.cols} gap={doc.gap} />

        <ReactGridLayout
          className="layout"
          layout={layout}
          cols={doc.cols}
          rowHeight={doc.rowHeight}
          margin={[doc.gap, doc.gap]}
          onLayoutChange={handleLayoutChange}
          draggableHandle=".drag-handle"
          isDraggable
          isResizable
          resizeHandles={["se", "sw", "ne", "nw", "e", "w", "s"]}
          compactType="vertical"       // auto-pack upward
          preventCollision={false}     // allow pushdown
        >
          {doc.blocks.map((block) => (
            <div key={block.id}>
              <LayoutEditorBlock block={block} />
            </div>
          ))}
        </ReactGridLayout>
      </div>
    </div>
  );
}

/** Faint column guides — visible only in editor mode */
function GridGuide({ cols, gap }: { cols: number; gap: number }) {
  return (
    <div
      className="pointer-events-none absolute inset-0 rounded-2xl opacity-30"
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${cols}, 1fr)`,
        gap,
        padding: gap,
      }}
    >
      {Array.from({ length: cols }).map((_, i) => (
        <div key={i} className="rounded bg-skin-accent/10 h-full" />
      ))}
    </div>
  );
}
```

---

## Part 4: The Editor Block Shell

Each block in the editor has drag handle, resize handles, and a context menu.

```tsx
// components/layout-editor/layout-editor-block.tsx
"use client";

import { useState } from "react";
import type { LayoutBlock } from "@/lib/layout/types";
import { GripVertical, Settings, Trash2, Maximize2 } from "lucide-react";

interface Props {
  block: LayoutBlock;
  onStyleChange?: (style: LayoutBlock["style"]) => void;
  onRemove?: () => void;
}

export function LayoutEditorBlock({ block, onStyleChange, onRemove }: Props) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className="group relative h-full w-full rounded-[var(--skin-block-radius)]
                 border border-skin-border bg-skin-surface
                 transition-all duration-150"
      style={{
        background: block.style?.background ?? "var(--skin-surface)",
        borderRadius: block.style?.borderRadius ?? "var(--skin-block-radius)",
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Drag handle — only the grip icon triggers drag, not the whole block */}
      <div
        className="drag-handle absolute left-2 top-2 z-10 cursor-grab
                   rounded-md p-1 opacity-0 transition-opacity
                   group-hover:opacity-100 active:cursor-grabbing
                   bg-skin-surface-alt/80 backdrop-blur-sm"
        title="Drag to move"
      >
        <GripVertical size={12} className="text-skin-ink-muted" />
      </div>

      {/* Context actions */}
      {isHovered && (
        <div className="absolute right-2 top-2 z-10 flex items-center gap-1">
          <BlockActionButton
            icon={<Maximize2 size={10} />}
            title="Make full width"
            onClick={() => onStyleChange?.({ ...block.style, colSpan: "full" })}
          />
          <BlockActionButton
            icon={<Settings size={10} />}
            title="Block settings"
            onClick={() => {/* open settings panel */}}
          />
          <BlockActionButton
            icon={<Trash2 size={10} />}
            title="Remove block"
            onClick={onRemove}
            danger
          />
        </div>
      )}

      {/* Block content — rendered at actual size */}
      <div className="h-full w-full overflow-hidden p-3">
        <BlockContentPreview block={block} />
      </div>
    </div>
  );
}

function BlockActionButton({
  icon, title, onClick, danger = false
}: {
  icon: React.ReactNode;
  title: string;
  onClick?: () => void;
  danger?: boolean;
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      className={`rounded p-1 backdrop-blur-sm transition-colors
        ${danger
          ? "bg-red-500/20 text-red-400 hover:bg-red-500/30"
          : "bg-skin-surface-alt/80 text-skin-ink-muted hover:text-skin-ink"
        }`}
    >
      {icon}
    </button>
  );
}
```

---

## Part 5: The Layout Renderer (Static Viewer — No RGL)

The viewer that all profile visitors see. Pure CSS Grid, no client JS, SSR-safe. Zero RGL bundle shipped to visitors.

```tsx
// components/skins/shared/layout-renderer.tsx
// This is a SERVER COMPONENT — no "use client"

import type { LayoutDocument, LayoutBlock } from "@/lib/layout/types";
import { LinkBlock } from "./blocks/link-block";
import { TextBlock } from "./blocks/text-block";
import { ImageBlock } from "./blocks/image-block";
import { EmbedBlock } from "./blocks/embed-block";
import { SocialBlock } from "./blocks/social-block";

interface Props {
  doc: LayoutDocument;
  profile: Profile;
}

export function LayoutRenderer({ doc, profile }: Props) {
  const { cols, rowHeight, gap, blocks } = doc;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${cols}, 1fr)`,
        gridAutoRows: `${rowHeight}px`,
        gap: `${gap}px`,
        width: "100%",
      }}
    >
      {blocks.map((block) => (
        <div
          key={block.id}
          style={{
            gridColumn: `${block.position.x + 1} / span ${block.position.w}`,
            gridRow: `${block.position.y + 1} / span ${block.position.h}`,
            borderRadius: block.style?.borderRadius ?? "var(--skin-block-radius)",
          }}
        >
          <BlockRenderer block={block} profile={profile} />
        </div>
      ))}
    </div>
  );
}

function BlockRenderer({ block, profile }: { block: LayoutBlock; profile: Profile }) {
  // Find the matching link data from profile
  const linkData = profile.links.find((l) => l.id === block.id);

  switch (block.type) {
    case "link":    return <LinkBlock  data={linkData} style={block.style} />;
    case "social":  return <SocialBlock data={linkData} style={block.style} />;
    case "text":    return <TextBlock  data={linkData} style={block.style} />;
    case "image":   return <ImageBlock data={linkData} style={block.style} />;
    case "embed":   return <EmbedBlock data={linkData} style={block.style} />;
    case "spacer":  return <div className="h-full w-full" />;
    case "divider": return <hr className="border-skin-border" />;
    default:        return null;
  }
}
```

**Mobile responsive handling in the renderer:**

```tsx
// Add responsive CSS for mobile — override grid positions
// Append this to the renderer's parent element

<style>{`
  @media (max-width: 600px) {
    .layout-grid > * {
      grid-column: 1 / -1 !important;  /* full width on mobile */
      grid-row: auto !important;        /* reflow naturally */
    }
  }
`}</style>
```

Or, if blocks have `mobileW`/`mobileH` positions, generate per-item media query overrides:

```typescript
function generateMobileStyles(blocks: LayoutBlock[], cols: number): string {
  return blocks
    .filter((b) => b.position.mobileW !== undefined)
    .map(
      (b) => `
        @media (max-width: 600px) {
          [data-block-id="${b.id}"] {
            grid-column: 1 / span ${b.position.mobileW ?? cols} !important;
            grid-row: auto !important;
          }
        }
      `
    )
    .join("\n");
}
```

---

## Part 6: Database Schema

```sql
-- Stores each profile's layout document as JSONB
CREATE TABLE profile_layouts (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id  UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  skin_id     TEXT NOT NULL,              -- layout can differ per skin
  document    JSONB NOT NULL,             -- the full LayoutDocument JSON
  version     INTEGER DEFAULT 1,
  source      TEXT DEFAULT 'preset',     -- 'preset' | 'user' | 'ai_generated'
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now(),
  UNIQUE(profile_id, skin_id)
);

-- Index for fast lookup
CREATE INDEX idx_profile_layouts_profile ON profile_layouts(profile_id);
```

**Drizzle schema:**

```typescript
// db/schema.ts
export const profileLayouts = pgTable("profile_layouts", {
  id:        uuid("id").primaryKey().defaultRandom(),
  profileId: uuid("profile_id").notNull().references(() => profiles.id),
  skinId:    text("skin_id").notNull(),
  document:  jsonb("document").$type<LayoutDocument>().notNull(),
  source:    text("source").default("preset"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (t) => ({
  uniq: unique().on(t.profileId, t.skinId),
}));
```

---

## Part 7: Auto-Save Strategy

Don't save on every drag event (too many DB writes). Use a debounced + explicit save pattern.

```typescript
// hooks/use-layout-autosave.ts
"use client";

import { useCallback, useRef } from "react";
import { useMutation } from "@tanstack/react-query"; // or your data layer
import type { LayoutDocument } from "@/lib/layout/types";

export function useLayoutAutoSave(profileId: string, skinId: string) {
  const pendingDoc = useRef<LayoutDocument | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isDirtyRef = useRef(false);

  const saveMutation = useMutation({
    mutationFn: async (doc: LayoutDocument) => {
      const res = await fetch("/api/layout/save", {
        method: "POST",
        body: JSON.stringify({ profileId, skinId, document: doc }),
      });
      if (!res.ok) throw new Error("Save failed");
    },
  });

  // Called on every drag/resize change — debounces 1.5s
  const onLayoutChange = useCallback((doc: LayoutDocument) => {
    pendingDoc.current = doc;
    isDirtyRef.current = true;

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      if (pendingDoc.current) {
        saveMutation.mutate(pendingDoc.current);
        isDirtyRef.current = false;
      }
    }, 1500);
  }, [saveMutation]);

  // Explicit save (Cmd+S or Save button)
  const saveNow = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (pendingDoc.current) {
      saveMutation.mutate(pendingDoc.current);
      isDirtyRef.current = false;
    }
  }, [saveMutation]);

  return {
    onLayoutChange,
    saveNow,
    isSaving: saveMutation.isPending,
    isDirty: isDirtyRef.current,
    lastSavedAt: saveMutation.submittedAt,
  };
}
```

---

## Part 8: The Customizer Integration

The layout editor lives inside your existing `<SkinCustomizer>` as a second tab alongside colors/fonts.

```
<SkinCustomizer>
  ├── Tab: "Style"     ← colors, fonts, block shape (existing)
  └── Tab: "Layout"    ← NEW: layout editor
        ├── <PresetPicker>    (5 preset thumbnails)
        ├── <LayoutEditor>    (RGL drag/resize canvas)
        ├── <BlockPanel>      (add new block types)
        └── <SaveButton>
```

```tsx
// In your customizer shell:

<Tabs defaultValue="style">
  <TabsList>
    <TabsTrigger value="style">Style</TabsTrigger>
    <TabsTrigger value="layout">Layout</TabsTrigger>
  </TabsList>

  <TabsContent value="style">
    {/* existing color/font/shape panels */}
  </TabsContent>

  <TabsContent value="layout">
    <ProGate feature="layoutCustomization">
      <PresetPicker
        presets={LAYOUT_PRESETS}
        active={currentDoc.presetId}
        onSelect={(preset) => applyPreset(preset, profile.links)}
      />
      <LayoutEditor
        document={currentDoc}
        onChange={onLayoutChange}
        onSave={saveNow}
      />
    </ProGate>
  </TabsContent>
</Tabs>
```

---

## Part 9: The Block Panel (Add New Blocks)

A sidebar panel showing block types the user can drag into the grid.

```tsx
// components/layout-editor/block-panel.tsx
"use client";

import { BLOCK_TYPE_REGISTRY } from "@/lib/layout/block-registry";

// Block registry maps type → label, icon, default size
const BLOCK_TYPE_REGISTRY = [
  { type: "link",    label: "Link",    icon: "🔗", defaultW: 12, defaultH: 1 },
  { type: "social",  label: "Socials", icon: "👾", defaultW: 12, defaultH: 1 },
  { type: "text",    label: "Text",    icon: "📝", defaultW: 6,  defaultH: 2 },
  { type: "image",   label: "Image",   icon: "🖼️", defaultW: 6,  defaultH: 3 },
  { type: "embed",   label: "Embed",   icon: "🎵", defaultW: 12, defaultH: 3 },
  { type: "divider", label: "Divider", icon: "—",  defaultW: 12, defaultH: 1 },
  { type: "spacer",  label: "Spacer",  icon: "↕️", defaultW: 12, defaultH: 1 },
];

// Each block type is draggable FROM the panel INTO the grid
// RGL supports this via its `droppingItem` prop
export function BlockPanel({ onAddBlock }: { onAddBlock: (type: string) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-[10px] font-mono uppercase tracking-widest text-skin-ink-muted">
        Add blocks
      </p>
      <div className="grid grid-cols-2 gap-2">
        {BLOCK_TYPE_REGISTRY.map((entry) => (
          <button
            key={entry.type}
            onClick={() => onAddBlock(entry.type)}
            className="flex items-center gap-2 rounded-lg border border-skin-border
                       bg-skin-surface px-3 py-2 text-left text-xs text-skin-ink
                       transition-colors hover:bg-skin-surface-alt"
          >
            <span>{entry.icon}</span>
            <span>{entry.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
```

---

## Part 10: Migrating Existing Skins

The current skins render `<SkinBlocks>` which just maps `profile.links` to a full-width stack. Here's how to migrate without breaking anything.

**Step 1:** When a profile loads, if no `profile_layouts` row exists → generate the `"single-col"` preset from their current links. This is the zero-migration path — existing users see no change.

```typescript
// lib/layout/get-or-init-layout.ts

export async function getOrInitLayout(
  profileId: string,
  skinId: string,
  linkIds: string[]
): Promise<LayoutDocument> {
  const existing = await db.query.profileLayouts.findFirst({
    where: and(
      eq(profileLayouts.profileId, profileId),
      eq(profileLayouts.skinId, skinId)
    ),
  });

  if (existing) return existing.document;

  // First visit — generate single-col preset and persist it
  const doc = generatePreset("single-col", linkIds);
  await db.insert(profileLayouts).values({
    profileId,
    skinId,
    document: doc,
    source: "preset",
  });
  return doc;
}
```

**Step 2:** Replace `<SkinBlocks>` in each skin with `<LayoutRenderer>`:

```tsx
// Before:
<SkinBlocks profile={profile} />

// After:
<LayoutRenderer doc={layoutDoc} profile={profile} />
```

**Step 3:** Pass `layoutDoc` as a prop from the skin's server component, loaded via `getOrInitLayout`.

---

## Part 11: Future — AI Layout Generation

Once the schema is in place, AI layout generation is the same pattern as AI skin token generation. The AI produces a valid `LayoutDocument` JSON from a description.

```
"Give me a bento grid with my music links prominent"
    ↓
AI returns LayoutDocument with music links at w:8, h:3 and others at w:4, h:2
    ↓
Validate with Zod LayoutDocumentSchema
    ↓
Instant preview → user applies → saved to DB
```

The system prompt for layout generation would describe the schema, explain what x/y/w/h mean, and show 2–3 examples of different layout styles (single-col, bento, magazine).

---

## Phased Rollout

### Phase 1 — Schema + Zero-Migration (Week 1)
- [ ] Define `LayoutDocument`, `LayoutBlock`, `GridPosition` types
- [ ] Create `profile_layouts` table
- [ ] Write `getOrInitLayout()` — auto-generates single-col for existing users
- [ ] Build `<LayoutRenderer>` (pure CSS Grid, server component)
- [ ] Replace `<SkinBlocks>` in all 14 skins with `<LayoutRenderer>`
- [ ] All existing users still see identical single-column layout

**End of Phase 1: zero visual change, full architecture in place.**

### Phase 2 — Editor + Presets (Week 2–3)
- [ ] Install `react-grid-layout`
- [ ] Build `<LayoutEditor>` with drag/resize
- [ ] Build `<PresetPicker>` with 5 layout thumbnails
- [ ] Build `<BlockPanel>` for adding block types
- [ ] Add "Layout" tab to `<SkinCustomizer>`
- [ ] Wire `useLayoutAutoSave` debounced save
- [ ] Plan gate: freeform editing = Pro, preset switching = Free

### Phase 3 — Per-Block Styling (Week 4)
- [ ] Per-block background color picker
- [ ] Per-block border radius override
- [ ] Size variants (sm/md/lg) per block
- [ ] Block type switching (turn a link into an image card)

### Phase 4 — Mobile Layout Editor (Week 5)
- [ ] Second RGL instance for mobile breakpoint
- [ ] Mobile preview toggle in editor
- [ ] `mobileW`/`mobileH` persisted per block

### Phase 5 — AI Layout Generation (Week 6)
- [ ] `LayoutDocumentSchema` Zod validation
- [ ] `/api/layout/ai-generate` route
- [ ] AI generation UI in the Layout tab

---

## Summary Table

| Layer | Technology | Why |
|---|---|---|
| Layout data format | JSON `LayoutDocument` | Serializable, DB-storable, AI-generatable |
| Editor interaction | `react-grid-layout` | Drag + resize + collision built-in, 23k stars |
| Viewer rendering | Native CSS Grid | Zero JS shipped to visitors, SSR-safe, fast |
| Grid system | 12 columns, variable rowHeight | Fine-grained control, familiar Bootstrap-style |
| Mobile | `mobileW`/`mobileH` per block | Independent mobile layout without 2nd editor |
| Save strategy | Debounced 1.5s + explicit | No DB hammer, instant feedback |
| Plan gating | Freeform edit = Pro | Clear upgrade moment |
| Migration | Auto-generate single-col | Zero breaking change for existing users |
| AI layout generation | Same token pattern, later phase | Schema is already AI-friendly JSON |

---

*Cladly layout system architecture — cladly.bio*
