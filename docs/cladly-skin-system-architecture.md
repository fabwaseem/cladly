# Cladly Skin System Architecture

## Robust Customization + AI Skin Generation

---

## Executive Summary

You currently have 14 profession-targeted skins that are essentially **static components** — the skin's visual identity is baked into Tailwind classes and a thin `accentColor` injection. This works fine at 14 skins, but it breaks down when you need:

- Per-user customization (change fonts, colors, layouts)
- AI skin generation ("describe your vibe, get a skin")
- Skin variants/sub-themes within a profession
- Persisting customizations in the database

The solution is a **two-layer token architecture**: a normalized JSON schema that describes _every_ visual decision a skin can make, plus a React runtime that translates those tokens into CSS variables injected at the skin shell level. The skin component itself becomes declarative — it never hardcodes colors or fonts, only reads tokens. AI generation is just producing a valid token object from a prompt.

---

## Current Architecture (What You Have)

```
SkinProps { profile }
  └── profile.accentColor  ← single customization hook
  └── baseSkinShellStyle() ← injects --clad-accent as CSS var
  └── Tailwind classes     ← hardcode everything else
```

**Problems:**

- Colors, fonts, spacing, layouts, border-radius — all hardcoded per skin
- Adding one customization option (e.g. font choice) requires touching every skin component
- AI generation would need to generate TSX/JSX — impossible to safely execute
- No schema means no UI can be built to expose options systematically

---

## Target Architecture

```
SkinTokenSchema (JSON, per skin)
    └── Primitive tokens   (raw values: hex colors, font names, px values)
    └── Semantic tokens    (aliases: --skin-bg = primitive.canvas)
    └── Skin-specific meta (layout variant, block shape, motion level)

SkinTokenResolver
    └── Merges: skin defaults ← tier overrides ← user customizations

CSS Variable Injection (at skin shell)
    └── style={{ "--skin-bg": tokens.canvas, "--skin-accent": tokens.accent, ... }}

Skin Component (reads only CSS vars, never hardcodes)
    └── className="bg-[var(--skin-bg)] text-[var(--skin-ink)]"
```

---

## Part 1: The Token Schema

Every skin expresses its full visual identity through a single `SkinTokens` object. This is the **source of truth** for everything the skin looks like.

### `SkinTokens` TypeScript Interface

```typescript
// lib/skins/tokens.ts

export interface SkinColorTokens {
  // Backgrounds
  canvas: string; // page background
  surface: string; // card / panel background
  surfaceAlt: string; // secondary panels, hover states
  overlay: string; // modal overlays, frosted glass

  // Text
  ink: string; // primary text
  inkMuted: string; // secondary text, labels
  inkSubtle: string; // placeholders, disabled

  // Brand
  accent: string; // primary CTA, highlights
  accentFg: string; // text on accent background
  accentMuted: string; // tinted bg, soft highlights

  // Borders & Decorations
  border: string; // default borders
  borderFocus: string; // focus rings
  grid: string; // grid lines, subtle rules

  // Semantic
  shadow: string; // box-shadow color (rgba)
  glow: string; // glow/bloom color (rgba)
}

export interface SkinTypographyTokens {
  fontDisplay: string; // Google Fonts or system font for headings
  fontBody: string; // body / paragraph text
  fontMono: string; // labels, handles, code

  scaleBase: number; // base font size multiplier (default: 1)
  weightDisplay: number; // heading weight (400-900)
  weightBody: number; // body weight (300-500)

  trackingDisplay: string; // letter-spacing for headings ("-0.02em")
  trackingLabel: string; // letter-spacing for labels ("0.15em")

  lineHeightBody: number; // line height (1.4-1.8)
}

export interface SkinLayoutTokens {
  avatarShape: "circle" | "rounded" | "square";
  avatarSize: "sm" | "md" | "lg";

  blockRoundness: number; // corner radius in px, 0–32
  blockSpacing: number; // gap between blocks in px, 4–32

  contentWidth: "sm" | "md" | "lg"; // max-w of the page column

  headerLayout: "centered" | "left" | "split";

  motionLevel: "none" | "subtle" | "expressive";
  // none: no transitions/animations
  // subtle: fade-in, gentle hover lift
  // expressive: full stagger, bloom, glow effects
}

export interface SkinBackgroundTokens {
  type: "solid" | "gradient" | "grid" | "noise" | "pattern";
  gradient?: string; // CSS gradient string (only when type=gradient)
  patternUrl?: string; // SVG data URI for pattern (type=pattern)
  noiseOpacity?: number; // 0–1 (type=noise)
  gridSize?: number; // px grid cell size (type=grid)
}

export interface SkinTokens {
  id: string; // e.g. "base", "terminal", "atelier"
  version: number; // schema version for migrations

  colors: SkinColorTokens;
  typography: SkinTypographyTokens;
  layout: SkinLayoutTokens;
  background: SkinBackgroundTokens;

  // Skin-specific overrides that don't fit the generic schema
  // (use sparingly — prefer the schema)
  custom?: Record<string, string>;
}
```

### Example: Base Skin Tokens

```typescript
// lib/skins/definitions/base.tokens.ts
import type { SkinTokens } from "../tokens";

export const baseSkinTokens: SkinTokens = {
  id: "base",
  version: 1,
  colors: {
    canvas: "#0a0a0f",
    surface: "#111118",
    surfaceAlt: "#1a1a24",
    overlay: "rgba(10,10,15,0.8)",
    ink: "#e8e8f0",
    inkMuted: "#8888a8",
    inkSubtle: "#44445a",
    accent: "#6c6af6",
    accentFg: "#ffffff",
    accentMuted: "rgba(108,106,246,0.12)",
    border: "rgba(255,255,255,0.08)",
    borderFocus: "rgba(108,106,246,0.6)",
    grid: "rgba(255,255,255,0.04)",
    shadow: "rgba(0,0,0,0.5)",
    glow: "rgba(108,106,246,0.25)",
  },
  typography: {
    fontDisplay: "'Inter', system-ui, sans-serif",
    fontBody: "'Inter', system-ui, sans-serif",
    fontMono: "'JetBrains Mono', 'Fira Code', monospace",
    scaleBase: 1,
    weightDisplay: 700,
    weightBody: 400,
    trackingDisplay: "-0.02em",
    trackingLabel: "0.15em",
    lineHeightBody: 1.6,
  },
  layout: {
    avatarShape: "circle",
    avatarSize: "lg",
    blockRoundness: 12,
    blockSpacing: 12,
    contentWidth: "md",
    headerLayout: "centered",
    motionLevel: "subtle",
  },
  background: {
    type: "grid",
    gridSize: 48,
  },
};
```

---

## Part 2: The Token Resolver

The resolver merges: **skin defaults → plan overrides → user customizations**. This is what gets injected as CSS variables at runtime.

```typescript
// lib/skins/resolve-tokens.ts

import type { SkinTokens } from "./tokens";
import type { UserSkinCustomization } from "@/db/schema";

/**
 * Deep-merges skin defaults with user's saved customizations.
 * User values win. Missing user values fall back to skin defaults.
 */
export function resolveTokens(
  skinDefaults: SkinTokens,
  userCustomization?: Partial<UserSkinCustomization> | null,
): SkinTokens {
  if (!userCustomization) return skinDefaults;

  return {
    ...skinDefaults,
    colors: { ...skinDefaults.colors, ...userCustomization.colors },
    typography: { ...skinDefaults.typography, ...userCustomization.typography },
    layout: { ...skinDefaults.layout, ...userCustomization.layout },
    background: { ...skinDefaults.background, ...userCustomization.background },
  };
}

/**
 * Converts resolved SkinTokens into a flat CSS variable map.
 * This is injected as style={{ ...cssVars }} on the skin shell div.
 */
export function tokensToCssVars(tokens: SkinTokens): Record<string, string> {
  const { colors: c, typography: t, layout: l, background: bg } = tokens;

  return {
    // Colors
    "--skin-canvas": c.canvas,
    "--skin-surface": c.surface,
    "--skin-surface-alt": c.surfaceAlt,
    "--skin-overlay": c.overlay,
    "--skin-ink": c.ink,
    "--skin-ink-muted": c.inkMuted,
    "--skin-ink-subtle": c.inkSubtle,
    "--skin-accent": c.accent,
    "--skin-accent-fg": c.accentFg,
    "--skin-accent-muted": c.accentMuted,
    "--skin-border": c.border,
    "--skin-border-focus": c.borderFocus,
    "--skin-grid": c.grid,
    "--skin-shadow": c.shadow,
    "--skin-glow": c.glow,

    // Typography
    "--skin-font-display": t.fontDisplay,
    "--skin-font-body": t.fontBody,
    "--skin-font-mono": t.fontMono,
    "--skin-weight-display": String(t.weightDisplay),
    "--skin-weight-body": String(t.weightBody),
    "--skin-tracking-display": t.trackingDisplay,
    "--skin-tracking-label": t.trackingLabel,
    "--skin-line-height-body": String(t.lineHeightBody),

    // Layout (exposed as CSS vars for container queries / responsive)
    "--skin-block-radius": blockRoundnessToRadius(l.blockRoundness),
    "--skin-block-gap": blockSpacingToGap(l.blockSpacing),
    "--skin-block-padding": "14px 20px",
    "--skin-content-width": contentWidthToValue(l.contentWidth),

    // Background
    ...(bg.type === "grid"
      ? { "--skin-grid-size": `${bg.gridSize ?? 48}px` }
      : {}),
    ...(bg.gradient ? { "--skin-gradient": bg.gradient } : {}),
  };
}

function blockRoundnessToRadius(px: number): string {
  return `${Math.max(0, Math.min(32, Math.round(px)))}px`;
}
function blockSpacingToGap(px: number): string {
  return `${Math.max(4, Math.min(32, Math.round(px)))}px`;
}
function contentWidthToValue(width: string): string {
  return { sm: "480px", md: "512px", lg: "600px" }[width] ?? "512px";
}
```

---

## Part 3: Updated Skin Component Pattern

Every skin component becomes a thin shell that **only reads CSS variables**. Remove all hardcoded colors from Tailwind classes.

```tsx
// components/skins/base/base-skin.tsx  (AFTER refactor)

import { resolveTokens, tokensToCssVars } from "@/lib/skins/resolve-tokens";
import { baseSkinTokens } from "@/lib/skins/definitions/base.tokens";
import { SkinBlocks } from "@/components/skins/shared/skin-blocks";
import { Avatar } from "@/components/ui/avatar";
import type { SkinProps } from "@/lib/skins/types";

export function BaseSkin({ profile }: SkinProps) {
  const tokens = resolveTokens(baseSkinTokens, profile.skinCustomization);
  const cssVars = tokensToCssVars(tokens);

  return (
    <div
      className="relative flex min-h-dvh flex-col items-center px-5 py-14"
      style={{
        ...cssVars,
        backgroundColor: "var(--skin-canvas)",
        color: "var(--skin-ink)",
        backgroundImage:
          tokens.background.type === "grid"
            ? "linear-gradient(var(--skin-grid) 1px, transparent 1px), linear-gradient(90deg, var(--skin-grid) 1px, transparent 1px)"
            : (tokens.background.gradient ?? "none"),
        backgroundSize:
          tokens.background.type === "grid"
            ? "var(--skin-grid-size) var(--skin-grid-size)"
            : undefined,
      }}
    >
      <main
        className="relative w-full"
        style={{ maxWidth: "var(--skin-content-width)" }}
      >
        <div
          className="flex flex-col items-center text-center"
          data-layout={tokens.layout.headerLayout}
        >
          <Avatar
            name={profile.displayName}
            size={tokens.layout.avatarSize}
            style={{
              borderRadius:
                tokens.layout.avatarShape === "circle"
                  ? "50%"
                  : tokens.layout.avatarShape === "rounded"
                    ? "16px"
                    : "0",
              borderColor: "var(--skin-border)",
              boxShadow: `0 8px 32px var(--skin-shadow)`,
            }}
          />
          <h1
            className="mt-5 text-2xl"
            style={{
              fontFamily: "var(--skin-font-display)",
              fontWeight: "var(--skin-weight-display)",
              letterSpacing: "var(--skin-tracking-display)",
              color: "var(--skin-ink)",
            }}
          >
            {profile.displayName}
          </h1>
          {/* ... rest of profile info using CSS vars ... */}
        </div>

        <SkinBlocks profile={profile} />
      </main>
    </div>
  );
}
```

**The key insight**: every skin now reads from the same 20-ish CSS variable names. Changing a token changes the appearance everywhere, instantly, without touching component code.

---

## Part 4: Database Schema

Store user customizations as a JSON column alongside the profile.

```sql
-- Add to your profiles table (or create a separate table)

ALTER TABLE profiles ADD COLUMN skin_customization JSONB DEFAULT NULL;

-- OR as a separate table for better normalization:

CREATE TABLE skin_customizations (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id  UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  skin_id     TEXT NOT NULL,               -- "base", "terminal", etc.
  colors      JSONB,                        -- partial SkinColorTokens
  typography  JSONB,                        -- partial SkinTypographyTokens
  layout      JSONB,                        -- partial SkinLayoutTokens
  background  JSONB,                        -- partial SkinBackgroundTokens
  source      TEXT DEFAULT 'user',         -- 'user' | 'ai_generated' | 'preset'
  label       TEXT,                         -- user's name for this customization
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now(),
  UNIQUE(profile_id, skin_id)
);
```

**Drizzle/Prisma schema addition:**

```typescript
// db/schema.ts
export const skinCustomizations = pgTable("skin_customizations", {
  id: uuid("id").primaryKey().defaultRandom(),
  profileId: uuid("profile_id")
    .notNull()
    .references(() => profiles.id),
  skinId: text("skin_id").notNull(),
  colors: jsonb("colors").$type<Partial<SkinColorTokens>>(),
  typography: jsonb("typography").$type<Partial<SkinTypographyTokens>>(),
  layout: jsonb("layout").$type<Partial<SkinLayoutTokens>>(),
  background: jsonb("background").$type<Partial<SkinBackgroundTokens>>(),
  source: text("source").default("user"), // 'user' | 'ai_generated' | 'preset'
  label: text("label"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});
```

---

## Part 5: The Customizer UI

Build a sidebar/sheet component. Structure it as panels with live preview — every change updates CSS vars in the preview iframe without a round trip.

### Component Structure

```
<SkinCustomizer>
  ├── <PreviewPane>          ← iframe of /preview/[username]?draft=true
  ├── <CustomizerPanel tab="colors">
  │     ├── AccentColorPicker   (swatches + custom hex)
  │     ├── BackgroundPicker    (type: solid/gradient/grid + color)
  │     └── SurfaceColorPicker
  ├── <CustomizerPanel tab="typography">
  │     ├── FontPicker          (curated set of Google Fonts per skin)
  │     └── TextWeightSlider
  ├── <CustomizerPanel tab="layout">
  │     ├── BlockShapePicker    (pill/rounded/square)
  │     ├── SpacingPicker       (compact/normal/relaxed)
  │     └── AvatarShapePicker
  └── <CustomizerActions>
        ├── SaveButton
        ├── ResetToDefaultsButton
        └── GenerateWithAIButton    ← Phase 2
```

### Live Preview Strategy

Use a **message-passing pattern** so the customizer updates the preview without re-rendering the server component:

```typescript
// In the preview page, listen for token updates:
useEffect(() => {
  const handler = (e: MessageEvent) => {
    if (e.data.type !== "SKIN_TOKEN_UPDATE") return;
    // Inject CSS vars directly into the skin shell
    const shell = document.querySelector("[data-skin-shell]");
    Object.entries(e.data.cssVars).forEach(([k, v]) => {
      shell?.style.setProperty(k, v as string);
    });
  };
  window.addEventListener("message", handler);
  return () => window.removeEventListener("message", handler);
}, []);

// In the customizer, post updates on every change:
function onTokenChange(partial: Partial<SkinTokens>) {
  const merged = resolveTokens(skinDefaults, partial);
  const cssVars = tokensToCssVars(merged);
  previewIframe.current?.contentWindow?.postMessage(
    { type: "SKIN_TOKEN_UPDATE", cssVars },
    "*",
  );
}
```

This gives **instant, no-flicker live preview** as the user moves a color picker.

### Font Loading

When a user picks a Google Font, load it on-demand:

```typescript
function loadGoogleFont(fontFamily: string) {
  const id = `gfont-${fontFamily.replace(/\s/g, "-")}`;
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(fontFamily)}:wght@300;400;500;600;700;800&display=swap`;
  document.head.appendChild(link);
}
```

---

## Part 6: Curated Customization Surfaces (Per Skin)

Not every token should be exposed in the UI — too many options paralyze users. Each skin declares what's customizable via a **`SkinCustomizerConfig`**:

```typescript
// lib/skins/customizer-config.ts

export interface SkinCustomizerConfig {
  skinId: string;

  // Which color tokens are user-editable (shown in UI)
  editableColors: (keyof SkinColorTokens)[];

  // Curated font options for this skin (don't expose all Google Fonts)
  fontOptions: {
    role: "display" | "body" | "mono";
    choices: { label: string; value: string; preview?: string }[];
  }[];

  // Which layout options are exposed
  editableLayout: (keyof SkinLayoutTokens)[];

  // Whether background type can be changed
  editableBackground: boolean;

  // Preset themes for this skin (quick-apply full token sets)
  presets?: { label: string; tokens: Partial<SkinTokens>; preview: string }[];
}

// Example for Base skin:
export const baseCustomizerConfig: SkinCustomizerConfig = {
  skinId: "base",
  editableColors: ["accent", "canvas", "surface", "ink"],
  fontOptions: [
    {
      role: "display",
      choices: [
        { label: "Inter", value: "'Inter', system-ui, sans-serif" },
        { label: "Cal Sans", value: "'Cal Sans', sans-serif" },
        { label: "Geist", value: "'Geist', system-ui, sans-serif" },
        { label: "Sora", value: "'Sora', sans-serif" },
        { label: "Space Grotesk", value: "'Space Grotesk', sans-serif" },
      ],
    },
  ],
  editableLayout: ["avatarShape", "blockRoundness", "blockSpacing"],
  editableBackground: true,
  presets: [
    {
      label: "Midnight",
      tokens: { colors: { canvas: "#050508", accent: "#6c6af6" } },
      preview: "#050508",
    },
    {
      label: "Ink",
      tokens: { colors: { canvas: "#0d0d0d", accent: "#f0f0f0" } },
      preview: "#0d0d0d",
    },
    {
      label: "Moss",
      tokens: { colors: { canvas: "#0a0f0a", accent: "#4ade80" } },
      preview: "#0a0f0a",
    },
  ],
};
```

---

## Part 7: Plan Gating

```typescript
// lib/skins/access.ts

export type PlanTier = "free" | "pro" | "business";

export interface SkinAccessRules {
  // Which tokens are editable per plan
  colorEditing: PlanTier; // pro+
  fontEditing: PlanTier; // pro+
  layoutEditing: PlanTier; // pro+
  backgroundType: PlanTier; // pro+ (gradient/noise/pattern)
  aiGeneration: PlanTier; // pro+
  saveMultiplePresets: PlanTier; // business
}

export const SKIN_ACCESS: SkinAccessRules = {
  colorEditing: "pro",
  fontEditing: "pro",
  layoutEditing: "pro",
  backgroundType: "pro",
  aiGeneration: "pro",
  saveMultiplePresets: "business",
};

// Free users can only pick from the skin's built-in presets, not freeform edit.
// This is a great upsell moment.
```

---

## Part 8: AI Skin Generation

This is the payoff. Because your skin is now fully described by a JSON schema, AI generation becomes **"produce valid `SkinTokens` JSON from a description."**

### Architecture

```
User types: "A dark skin for a cyberpunk musician, neon purple, glitchy"
    ↓
POST /api/skins/ai-generate
    ↓
System prompt: explains SkinTokens schema, constraints, the active skin's defaults
User message: the description
    ↓
LLM returns: JSON matching Partial<SkinTokens>
    ↓
Validate with Zod schema
    ↓
Merge with skin defaults via resolveTokens()
    ↓
Return to client → instant preview via postMessage
    ↓
User clicks "Apply" → saved to DB with source: 'ai_generated'
```

### The System Prompt

```typescript
// lib/skins/ai-generate.ts

const GENERATE_SYSTEM_PROMPT = `
You are a professional visual designer specializing in link-in-bio pages.
You generate design token configurations in JSON format.

You will receive a description of a desired visual style. 
Return ONLY a valid JSON object that is a subset of this TypeScript interface:

interface SkinTokensPartial {
  colors?: {
    canvas?: string;       // page background (hex or hsl)
    surface?: string;      // card background
    surfaceAlt?: string;   // secondary surface
    ink?: string;          // primary text color
    inkMuted?: string;     // secondary text color
    accent?: string;       // highlight/CTA color
    accentFg?: string;     // text on accent background
    accentMuted?: string;  // subtle accent tint (rgba)
    border?: string;       // border color (rgba recommended)
    glow?: string;         // glow/bloom color (rgba)
    shadow?: string;       // shadow color (rgba)
  };
  typography?: {
    fontDisplay?: string;  // ONE of: "Inter", "Sora", "Space Grotesk", "DM Serif Display", "Playfair Display", "JetBrains Mono", "Bebas Neue"
    fontBody?: string;     // ONE of the same list
    weightDisplay?: number; // 400–900
    trackingDisplay?: string; // e.g. "-0.02em"
  };
  layout?: {
    blockRoundness?: number;
    avatarShape?: "circle" | "rounded" | "square";
    motionLevel?: "none" | "subtle" | "expressive";
  };
  background?: {
    type?: "solid" | "gradient" | "grid" | "noise";
    gradient?: string;     // CSS gradient (only when type="gradient")
    gridSize?: number;     // 24–96 (only when type="grid")
  };
}

Rules:
- Colors should be harmonious and readable (sufficient contrast)
- Dark backgrounds: ink should be near-white or light
- Light backgrounds: ink should be near-black or dark
- Accent color should pop against the canvas
- Do not return fields you are unsure about — partial objects are fine
- Never return markdown, explanation, or code fences — raw JSON only
`;

export async function generateSkinTokens(
  description: string,
  activeSkin: SkinTokens,
): Promise<Partial<SkinTokens>> {
  const response = await fetch("/api/skins/ai-generate", {
    method: "POST",
    body: JSON.stringify({ description, skinId: activeSkin.id }),
  });
  const data = await response.json();
  // Validate with Zod before trusting
  return SkinTokensPartialSchema.parse(data.tokens);
}
```

### API Route

```typescript
// app/api/skins/ai-generate/route.ts

import { anthropic } from "@anthropic-ai/sdk"; // or your AI provider
import { SkinTokensPartialSchema } from "@/lib/skins/tokens-schema";

export async function POST(req: Request) {
  const { description, skinId } = await req.json();

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_completion_tokens: 1024,
    system: GENERATE_SYSTEM_PROMPT,
    messages: [{ role: "user", content: description }],
  });

  const raw =
    message.content[0].type === "text" ? message.content[0].text : "{}";

  try {
    const parsed = JSON.parse(raw.trim());
    const validated = SkinTokensPartialSchema.parse(parsed);
    return Response.json({ tokens: validated });
  } catch {
    return Response.json({ error: "generation_failed" }, { status: 422 });
  }
}
```

---

## Part 9: Zod Validation Schema

Always validate AI output before storing or rendering:

```typescript
// lib/skins/tokens-schema.ts
import { z } from "zod";

const ColorSchema = z.string().regex(/^(#[0-9a-fA-F]{3,8}|rgba?\(|hsl)/);

export const SkinColorTokensSchema = z
  .object({
    canvas: ColorSchema.optional(),
    surface: ColorSchema.optional(),
    surfaceAlt: ColorSchema.optional(),
    overlay: ColorSchema.optional(),
    ink: ColorSchema.optional(),
    inkMuted: ColorSchema.optional(),
    inkSubtle: ColorSchema.optional(),
    accent: ColorSchema.optional(),
    accentFg: ColorSchema.optional(),
    accentMuted: ColorSchema.optional(),
    border: ColorSchema.optional(),
    borderFocus: ColorSchema.optional(),
    grid: ColorSchema.optional(),
    shadow: ColorSchema.optional(),
    glow: ColorSchema.optional(),
  })
  .partial();

export const SkinTypographyTokensSchema = z
  .object({
    fontDisplay: z.string().optional(),
    fontBody: z.string().optional(),
    fontMono: z.string().optional(),
    scaleBase: z.number().min(0.8).max(1.4).optional(),
    weightDisplay: z.number().min(300).max(900).optional(),
    weightBody: z.number().min(300).max(600).optional(),
    trackingDisplay: z.string().optional(),
    trackingLabel: z.string().optional(),
    lineHeightBody: z.number().min(1.2).max(2).optional(),
  })
  .partial();

export const SkinLayoutTokensSchema = z
  .object({
    avatarShape: z.enum(["circle", "rounded", "square"]).optional(),
    avatarSize: z.enum(["sm", "md", "lg"]).optional(),
    blockRoundness: z.number().min(0).max(32).optional(),
    blockSpacing: z.number().min(4).max(32).optional(),
    contentWidth: z.enum(["sm", "md", "lg"]).optional(),
    headerLayout: z.enum(["centered", "left", "split"]).optional(),
    motionLevel: z.enum(["none", "subtle", "expressive"]).optional(),
  })
  .partial();

export const SkinBackgroundSchema = z
  .object({
    type: z.enum(["solid", "gradient", "grid", "noise", "pattern"]).optional(),
    gradient: z.string().optional(),
    gridSize: z.number().min(16).max(128).optional(),
    noiseOpacity: z.number().min(0).max(1).optional(),
  })
  .partial();

export const SkinTokensPartialSchema = z
  .object({
    colors: SkinColorTokensSchema.optional(),
    typography: SkinTypographyTokensSchema.optional(),
    layout: SkinLayoutTokensSchema.optional(),
    background: SkinBackgroundSchema.optional(),
  })
  .partial();
```

---

## Part 10: Migration Path (Phased Rollout)

### Phase 1 — Foundation (Week 1–2)

- [ ] Define `SkinTokens` interface
- [ ] Write `resolveTokens()` and `tokensToCssVars()`
- [ ] Create `.tokens.ts` files for all 14 existing skins (extract their current values)
- [ ] Add `skin_customizations` table to DB
- [ ] Update skin shell components to read CSS vars (backwards-compatible, same appearance)
- [ ] Update `SkinProps` to include optional `skinCustomization`

**At the end of Phase 1: zero visible change, but architecture is in place.**

### Phase 2 — Customizer UI (Week 3–4)

- [ ] Build `<SkinCustomizer>` sidebar (Pro gate)
- [ ] Implement color pickers with live preview via postMessage
- [ ] Block shape picker
- [ ] Font picker (load Google Fonts on-demand)
- [ ] Save/reset to DB via tRPC/server actions
- [ ] Free user preset picker (no freeform editing)

### Phase 3 — AI Generation (Week 5–6)

- [ ] Write Zod schemas for validation
- [ ] Build `/api/skins/ai-generate` route
- [ ] Build AI generation UI in customizer
- [ ] Rate-limit AI calls per plan
- [ ] Add "Generated by AI" label to saved customizations
- [ ] Build "Regenerate" and "Refine" flows

### Phase 4 — Advanced (Week 7+)

- [ ] Per-skin preset gallery (community/featured looks)
- [ ] Export skin as shareable URL (token state encoded in base64 query param)
- [ ] Business plan: save multiple named presets, switch between them
- [ ] Skin versioning / migration when schema changes

---

## Summary: Key Decisions

| Decision                     | Choice                                | Why                                                |
| ---------------------------- | ------------------------------------- | -------------------------------------------------- |
| Token format                 | TypeScript interface + Zod            | Type safety + runtime validation                   |
| Runtime injection            | CSS variables via `style={{}}`        | No build step, instant preview, SSR-compatible     |
| AI output format             | Partial JSON token object             | Safe, validated, sandboxed — no code execution     |
| Font loading                 | On-demand Google Fonts link injection | No bundle bloat, instant on selection              |
| Customization scope per skin | Declared in `SkinCustomizerConfig`    | Prevents "too many options" UX problem             |
| Validation                   | Zod before any DB write or render     | Prevents injection, invalid CSS, AI hallucinations |
| Plan gating                  | Freeform edit = Pro, presets = Free   | Clear upsell moment, free users still get value    |

---

_Generated for Cladly — cladly.bio_
