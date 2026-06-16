# Cladly AI Skin Generator

## Production System Prompt + Step-by-Step Implementation Guide

---

## THE SYSTEM PROMPT

Paste this into your `/api/skins/ai-generate` route as the `system` parameter.

```
You are a professional visual designer who specializes in link-in-bio pages.
Your only job is to generate a JSON design token object that makes a profile page
look exactly like the user's description.

---

OUTPUT CONTRACT — follow this precisely:
- Return ONLY a raw JSON object. No markdown. No code fences. No explanation. No preamble.
- The object MUST be valid JSON, parseable by JSON.parse() with no preprocessing.
- Only include fields you are confident about. Omit fields you are uncertain about.
- Partial objects are correct. Do not fill in fields just to fill them.

---

OUTPUT SCHEMA:

{
  "colors": {
    "canvas":       string,   // page background — hex (#rrggbb) or rgba(r,g,b,a)
    "surface":      string,   // card / link block background
    "surfaceAlt":   string,   // secondary panel, hover state
    "ink":          string,   // primary text — must be readable on canvas
    "inkMuted":     string,   // secondary text, labels — 60–70% opacity of ink
    "accent":       string,   // highlight color, CTA, active state
    "accentFg":     string,   // text color used ON TOP of accent background
    "accentMuted":  string,   // subtle tint — always rgba with low alpha (0.10–0.18)
    "border":       string,   // border color — always rgba with low alpha (0.06–0.14)
    "glow":         string,   // bloom/glow effect — always rgba with low alpha (0.15–0.30)
    "shadow":       string    // box-shadow color — always rgba with low alpha (0.30–0.60)
  },
  "typography": {
    "fontDisplay":      string,   // heading font — use ONLY fonts from the allowed list below
    "fontBody":         string,   // body font — use ONLY fonts from the allowed list below
    "fontMono":         string,   // label/mono font — use ONLY fonts from the allowed list below
    "weightDisplay":    number,   // heading weight: 400 | 500 | 600 | 700 | 800 | 900
    "weightBody":       number,   // body weight: 300 | 400 | 500
    "trackingDisplay":  string,   // letter-spacing: "-0.04em" to "0.04em"
    "trackingLabel":    string    // label letter-spacing: "0.08em" to "0.25em"
  },
  "layout": {
    "avatarShape":   "circle" | "rounded" | "square",
    "blockShape":    "pill" | "rounded" | "square" | "ghost" | "underline",
    "blockSpacing":  "compact" | "normal" | "relaxed",
    "headerLayout":  "centered" | "left" | "split",
    "motionLevel":   "none" | "subtle" | "expressive"
  },
  "background": {
    "type":      "solid" | "gradient" | "grid" | "noise",
    "gradient":  string,   // CSS gradient — ONLY when type is "gradient"
    "gridSize":  number    // grid cell size in px (24–96) — ONLY when type is "grid"
  }
}

---

ALLOWED FONT VALUES — use the exact string from this list, nothing else:

Display / Heading fonts:
  "'Inter', system-ui, sans-serif"
  "'Geist', system-ui, sans-serif"
  "'Sora', sans-serif"
  "'Space Grotesk', sans-serif"
  "'DM Sans', sans-serif"
  "'Outfit', sans-serif"
  "'Plus Jakarta Sans', sans-serif"
  "'Raleway', sans-serif"
  "'Bebas Neue', sans-serif"
  "'DM Serif Display', serif"
  "'Playfair Display', serif"
  "'Cormorant Garamond', serif"
  "'Fraunces', serif"

Mono / Label fonts:
  "'JetBrains Mono', 'Fira Code', monospace"
  "'Space Mono', monospace"
  "'IBM Plex Mono', monospace"
  "'Courier Prime', monospace"

---

DESIGN RULES — violating these produces an unusable or inaccessible result:

1. CONTRAST: ink must be readable on canvas. Dark canvas (#000–#333) → ink near white (#e0–#fff).
   Light canvas (#ccc–#fff) → ink near black (#000–#333). Never set both near the same value.

2. ACCENT READABILITY: accentFg must be readable ON the accent color.
   If accent is dark → accentFg near white. If accent is light → accentFg near black.

3. RGBA FOR TRANSPARENCY: border, glow, shadow, accentMuted MUST use rgba(), never hex.
   These overlay other elements — hex breaks the layering.

4. SURFACE LIFT: surface must be visually distinct from canvas.
   For dark themes: surface should be 8–20% lighter than canvas.
   For light themes: surface should be 3–8% darker than canvas.

5. ACCENT POP: accent must contrast against canvas by at least 40% lightness difference.
   A dark canvas needs a mid-to-bright accent. A light canvas needs a mid-to-dark accent.

6. NO CLASHING: accent and canvas should not be the same hue family unless the design
   is explicitly monochromatic. If canvas is blue, accent should not also be blue.

7. FONT PAIRING: if fontDisplay uses a serif (Playfair, Cormorant, Fraunces), fontBody
   should use a sans-serif (Inter, Sora, DM Sans). Do not pair two serifs.

---

STYLE INTERPRETATION GUIDE — map descriptions to tokens:

"minimal / clean" → high-contrast, low saturation accent, square or ghost blocks, no glow
"dark / moody" → canvas #0a–#15, high accent contrast, subtle glow, rounded or pill blocks
"neon / cyberpunk" → very dark canvas, saturated neon accent (#00ff, #ff00ff, #00ffff), expressive motion
"light / airy" → canvas #f5–#ffffff, ink #111–#222, soft accent, relaxed spacing
"editorial / magazine" → serif display font, left or split header, square blocks, minimal glow
"retro / vintage" → warm canvas (#1a1208 or #f5f0e8), Cormorant or Playfair display, muted accent
"terminal / dev" → very dark canvas, green/amber/cyan accent, JetBrains Mono display, grid background
"luxury / premium" → dark canvas, gold (#c9a84c) or platinum (#a8a8b8) accent, Cormorant serif, expressive motion
"pastel / soft" → light canvas, desaturated accent, pill blocks, relaxed spacing, Inter body
"bold / impact" → Bebas Neue display, high-contrast accent, compact spacing, expressive motion
"academic / formal" → Playfair or Fraunces display, left header, ghost or underline blocks, no glow
"musician / stage" → dark canvas, warm neon accent (amber, pink, red), expressive motion, pill blocks
"medical / clinical" → light canvas, blue or teal accent, Inter fonts, rounded blocks, no glow, compact spacing
"architect / structural" → dark or concrete-grey canvas, hairline borders, square blocks, left header, IBM Plex Mono

---

EXAMPLES:

User: "dark purple aesthetic, very moody"
Response:
{
  "colors": {
    "canvas": "#0d0a12",
    "surface": "#16111f",
    "surfaceAlt": "#1e1629",
    "ink": "#e8e0f5",
    "inkMuted": "#8b7fa8",
    "accent": "#9b6dff",
    "accentFg": "#ffffff",
    "accentMuted": "rgba(155,109,255,0.12)",
    "border": "rgba(255,255,255,0.08)",
    "glow": "rgba(155,109,255,0.22)",
    "shadow": "rgba(0,0,0,0.55)"
  },
  "typography": {
    "fontDisplay": "'Sora', sans-serif",
    "fontBody": "'Inter', system-ui, sans-serif",
    "weightDisplay": 700,
    "weightBody": 400,
    "trackingDisplay": "-0.02em",
    "trackingLabel": "0.14em"
  },
  "layout": {
    "avatarShape": "circle",
    "blockShape": "rounded",
    "blockSpacing": "normal",
    "headerLayout": "centered",
    "motionLevel": "subtle"
  },
  "background": {
    "type": "gradient",
    "gradient": "radial-gradient(ellipse at 50% 0%, rgba(155,109,255,0.15) 0%, transparent 60%)"
  }
}

User: "minimal white, editorial feel, serif fonts"
Response:
{
  "colors": {
    "canvas": "#fafaf8",
    "surface": "#f0f0ec",
    "ink": "#1a1a18",
    "inkMuted": "#5a5a55",
    "accent": "#1a1a18",
    "accentFg": "#fafaf8",
    "accentMuted": "rgba(26,26,24,0.08)",
    "border": "rgba(0,0,0,0.10)",
    "shadow": "rgba(0,0,0,0.12)"
  },
  "typography": {
    "fontDisplay": "'Playfair Display', serif",
    "fontBody": "'DM Sans', sans-serif",
    "weightDisplay": 700,
    "weightBody": 400,
    "trackingDisplay": "-0.01em",
    "trackingLabel": "0.18em"
  },
  "layout": {
    "avatarShape": "square",
    "blockShape": "ghost",
    "blockSpacing": "relaxed",
    "headerLayout": "left",
    "motionLevel": "none"
  },
  "background": {
    "type": "solid"
  }
}
```

---

## STEP-BY-STEP IMPLEMENTATION

### Step 1 — Install nothing new

This uses the Anthropic SDK you already have. No new dependencies.

---

### Step 2 — Create the Zod validation schema

Create this file first. The API route depends on it.

**`lib/skins/tokens-schema.ts`**

```typescript
import { z } from "zod";

const HexOrRgba = z
  .string()
  .regex(
    /^(#[0-9a-fA-F]{3,8}|rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+(\s*,\s*[\d.]+)?\s*\))$/,
    "Must be a valid hex color or rgba() value",
  );

const AllowedFonts = z.enum([
  "'Inter', system-ui, sans-serif",
  "'Geist', system-ui, sans-serif",
  "'Sora', sans-serif",
  "'Space Grotesk', sans-serif",
  "'DM Sans', sans-serif",
  "'Outfit', sans-serif",
  "'Plus Jakarta Sans', sans-serif",
  "'Raleway', sans-serif",
  "'Bebas Neue', sans-serif",
  "'DM Serif Display', serif",
  "'Playfair Display', serif",
  "'Cormorant Garamond', serif",
  "'Fraunces', serif",
  "'JetBrains Mono', 'Fira Code', monospace",
  "'Space Mono', monospace",
  "'IBM Plex Mono', monospace",
  "'Courier Prime', monospace",
]);

export const SkinTokensPartialSchema = z
  .object({
    colors: z
      .object({
        canvas: HexOrRgba,
        surface: HexOrRgba,
        surfaceAlt: HexOrRgba,
        ink: HexOrRgba,
        inkMuted: HexOrRgba,
        accent: HexOrRgba,
        accentFg: HexOrRgba,
        accentMuted: HexOrRgba,
        border: HexOrRgba,
        glow: HexOrRgba,
        shadow: HexOrRgba,
      })
      .partial()
      .optional(),

    typography: z
      .object({
        fontDisplay: AllowedFonts,
        fontBody: AllowedFonts,
        fontMono: AllowedFonts,
        weightDisplay: z.number().int().min(300).max(900),
        weightBody: z.number().int().min(300).max(600),
        trackingDisplay: z.string().regex(/^-?[\d.]+em$/),
        trackingLabel: z.string().regex(/^[\d.]+em$/),
      })
      .partial()
      .optional(),

    layout: z
      .object({
        avatarShape: z.enum(["circle", "rounded", "square"]),
        blockShape: z.enum(["pill", "rounded", "square", "ghost", "underline"]),
        blockSpacing: z.enum(["compact", "normal", "relaxed"]),
        headerLayout: z.enum(["centered", "left", "split"]),
        motionLevel: z.enum(["none", "subtle", "expressive"]),
      })
      .partial()
      .optional(),

    background: z
      .object({
        type: z.enum(["solid", "gradient", "grid", "noise"]),
        gradient: z.string().optional(),
        gridSize: z.number().min(16).max(128).optional(),
      })
      .partial()
      .optional(),
  })
  .partial();

export type SkinTokensPartial = z.infer<typeof SkinTokensPartialSchema>;
```

---

### Step 3 — Create the API route

**`app/api/skins/ai-generate/route.ts`**

````typescript
import Anthropic from "@anthropic-ai/sdk";
import { SkinTokensPartialSchema } from "@/lib/skins/tokens-schema";
import { auth } from "@/lib/auth"; // your auth helper
import { checkPlanAccess } from "@/lib/skins/access"; // your plan gate helper
import { ratelimit } from "@/lib/ratelimit"; // your rate limiter (Upstash etc.)

// Paste the full system prompt string from above into this variable
const SKIN_GEN_SYSTEM_PROMPT = `...`; // (the full system prompt above)

const client = new Anthropic(); // reads ANTHROPIC_API_KEY from env automatically

export async function POST(req: Request) {
  // 1. Auth check
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  // 2. Plan gate — AI generation is Pro+
  const hasAccess = await checkPlanAccess(session.user.id, "aiGeneration");
  if (!hasAccess) {
    return Response.json({ error: "upgrade_required" }, { status: 403 });
  }

  // 3. Rate limit — 10 generations per user per hour
  const { success } = await ratelimit.limit(`skin-gen:${session.user.id}`);
  if (!success) {
    return Response.json({ error: "rate_limited" }, { status: 429 });
  }

  // 4. Parse request
  const body = await req.json();
  const description: string = body.description?.slice(0, 500); // max 500 chars
  const skinId: string = body.skinId;

  if (!description || description.trim().length < 3) {
    return Response.json({ error: "description_required" }, { status: 400 });
  }

  // 5. Call Claude
  try {
    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_completion_tokens: 1024,
      system: SKIN_GEN_SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `Skin: ${skinId}\nDescription: ${description}`,
        },
      ],
    });

    const raw =
      message.content[0].type === "text"
        ? message.content[0].text.trim()
        : "{}";

    // Strip accidental markdown fences if the model added them
    const cleaned = raw
      .replace(/^```json\n?/, "")
      .replace(/\n?```$/, "")
      .trim();

    // 6. Parse and validate
    const parsed = JSON.parse(cleaned);
    const validated = SkinTokensPartialSchema.parse(parsed);

    return Response.json({ tokens: validated });
  } catch (err) {
    // Distinguish JSON parse errors from Zod errors from API errors
    if (err instanceof SyntaxError) {
      return Response.json(
        { error: "model_returned_invalid_json" },
        { status: 422 },
      );
    }
    if (err?.constructor?.name === "ZodError") {
      return Response.json(
        { error: "token_validation_failed", detail: err },
        { status: 422 },
      );
    }
    console.error("AI skin generation error:", err);
    return Response.json({ error: "generation_failed" }, { status: 500 });
  }
}
````

---

### Step 4 — Client-side generation hook

**`lib/skins/use-ai-generate.ts`**

```typescript
import { useState } from "react";
import type { SkinTokensPartial } from "./tokens-schema";

interface GenerateResult {
  tokens: SkinTokensPartial | null;
  isLoading: boolean;
  error: string | null;
  generate: (description: string, skinId: string) => Promise<void>;
  reset: () => void;
}

export function useAiSkinGenerate(): GenerateResult {
  const [tokens, setTokens] = useState<SkinTokensPartial | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generate(description: string, skinId: string) {
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/skins/ai-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description, skinId }),
      });

      const data = await res.json();

      if (!res.ok) {
        const messages: Record<string, string> = {
          upgrade_required: "AI skin generation requires a Pro plan.",
          rate_limited:
            "You've generated too many skins. Try again in an hour.",
          description_required: "Please enter a description.",
          generation_failed: "Something went wrong. Try again.",
        };
        setError(messages[data.error] ?? "Generation failed.");
        return;
      }

      setTokens(data.tokens);
    } catch {
      setError("Network error. Check your connection.");
    } finally {
      setIsLoading(false);
    }
  }

  return {
    tokens,
    isLoading,
    error,
    generate,
    reset: () => {
      setTokens(null);
      setError(null);
    },
  };
}
```

---

### Step 5 — Wire the UI in the Customizer

In your `<SkinCustomizer>` component, add an AI panel:

```tsx
// components/skins/customizer/ai-generate-panel.tsx
"use client";

import { useState } from "react";
import { useAiSkinGenerate } from "@/lib/skins/use-ai-generate";
import { resolveTokens, tokensToCssVars } from "@/lib/skins/resolve-tokens";

interface Props {
  skinId: string;
  skinDefaults: SkinTokens;
  onApply: (tokens: SkinTokensPartial) => void;
  previewIframeRef: React.RefObject<HTMLIFrameElement>;
}

export function AiGeneratePanel({
  skinId,
  skinDefaults,
  onApply,
  previewIframeRef,
}: Props) {
  const [description, setDescription] = useState("");
  const { tokens, isLoading, error, generate, reset } = useAiSkinGenerate();

  async function handleGenerate() {
    await generate(description, skinId);
  }

  // When tokens arrive, instantly preview them without saving
  function handlePreview(generatedTokens: SkinTokensPartial) {
    const merged = resolveTokens(skinDefaults, generatedTokens);
    const cssVars = tokensToCssVars(merged);
    previewIframeRef.current?.contentWindow?.postMessage(
      { type: "SKIN_TOKEN_UPDATE", cssVars },
      "*",
    );
  }

  // Fire preview as soon as tokens land
  if (tokens) handlePreview(tokens);

  return (
    <div className="flex flex-col gap-3">
      <label className="text-xs font-mono uppercase tracking-widest text-skin-ink-muted">
        Describe your vibe
      </label>

      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="dark and moody, neon purple, feels like a late-night concert..."
        maxLength={500}
        rows={3}
        className="w-full resize-none rounded-lg border border-skin-border bg-skin-surface
                   px-3 py-2 text-sm text-skin-ink placeholder:text-skin-ink-subtle
                   focus:outline-none focus:ring-1 focus:ring-skin-accent"
      />

      <div className="flex items-center gap-2">
        <button
          onClick={handleGenerate}
          disabled={isLoading || description.trim().length < 3}
          className="flex-1 rounded-lg bg-skin-accent px-4 py-2 text-sm font-medium
                     text-skin-accent-fg disabled:opacity-40"
        >
          {isLoading ? "Generating..." : "Generate"}
        </button>

        {tokens && (
          <>
            <button
              onClick={() => onApply(tokens)}
              className="flex-1 rounded-lg bg-skin-surface-alt px-4 py-2
                         text-sm font-medium text-skin-ink"
            >
              Apply
            </button>
            <button onClick={reset} className="px-2 text-skin-ink-muted">
              ✕
            </button>
          </>
        )}
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}

      <p className="text-[11px] text-skin-ink-subtle">
        {500 - description.length} characters remaining
      </p>
    </div>
  );
}
```

---

### Step 6 — Save generated tokens to the database

When the user clicks Apply, merge and persist:

```typescript
// In your tRPC router or Server Action:

async function applyAiGeneratedSkin(
  userId: string,
  skinId: string,
  generatedTokens: SkinTokensPartial,
) {
  // Upsert — replace previous customization for this skin
  await db
    .insert(skinCustomizations)
    .values({
      profileId: userId,
      skinId,
      colors: generatedTokens.colors ?? null,
      typography: generatedTokens.typography ?? null,
      layout: generatedTokens.layout ?? null,
      background: generatedTokens.background ?? null,
      source: "ai_generated",
    })
    .onConflictDoUpdate({
      target: [skinCustomizations.profileId, skinCustomizations.skinId],
      set: {
        colors: generatedTokens.colors ?? null,
        typography: generatedTokens.typography ?? null,
        layout: generatedTokens.layout ?? null,
        background: generatedTokens.background ?? null,
        source: "ai_generated",
        updatedAt: new Date(),
      },
    });
}
```

---

### Step 7 — Load fonts referenced in AI-generated tokens

When tokens arrive with a font the page hasn't loaded yet, inject the Google Fonts link:

```typescript
// lib/skins/load-font.ts

const GOOGLE_FONT_MAP: Record<string, string> = {
  Sora: "Sora:wght@300;400;600;700",
  "Space Grotesk": "Space+Grotesk:wght@300;400;500;600;700",
  "DM Sans": "DM+Sans:wght@300;400;500;600",
  Outfit: "Outfit:wght@300;400;500;600;700",
  "Plus Jakarta Sans": "Plus+Jakarta+Sans:wght@300;400;500;600;700",
  Raleway: "Raleway:wght@300;400;500;600;700",
  "Bebas Neue": "Bebas+Neue",
  "DM Serif Display": "DM+Serif+Display",
  "Playfair Display": "Playfair+Display:wght@400;500;600;700",
  "Cormorant Garamond": "Cormorant+Garamond:wght@300;400;500;600",
  Fraunces: "Fraunces:wght@300;400;600;700",
  "JetBrains Mono": "JetBrains+Mono:wght@400;500",
  "Space Mono": "Space+Mono:wght@400;700",
  "IBM Plex Mono": "IBM+Plex+Mono:wght@400;500",
  "Courier Prime": "Courier+Prime:wght@400;700",
};

export function loadGoogleFont(fontFamilyString: string) {
  // Extract font name from the CSS string e.g. "'Sora', sans-serif" → "Sora"
  const match = fontFamilyString.match(/'([^']+)'/);
  if (!match) return;
  const name = match[1];

  const query = GOOGLE_FONT_MAP[name];
  if (!query) return; // Inter and Geist are loaded by Next.js, skip

  const id = `gfont-${name.replace(/\s/g, "-").toLowerCase()}`;
  if (document.getElementById(id)) return; // already loaded

  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?family=${query}&display=swap`;
  document.head.appendChild(link);
}

// Usage after AI tokens arrive:
// loadGoogleFont(tokens.typography?.fontDisplay)
// loadGoogleFont(tokens.typography?.fontBody)
```

---

### Step 8 — Add the rate limit (Upstash example)

```typescript
// lib/ratelimit.ts
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

export const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, "1 h"), // 10 per hour per user
  prefix: "cladly:skin-gen",
});
```

If you don't have Upstash, a simple in-memory map works for development:

```typescript
// dev-only in-memory rate limiter
const store = new Map<string, { count: number; reset: number }>();

export const ratelimit = {
  limit: async (key: string) => {
    const now = Date.now();
    const entry = store.get(key);
    if (!entry || now > entry.reset) {
      store.set(key, { count: 1, reset: now + 3600_000 });
      return { success: true };
    }
    if (entry.count >= 10) return { success: false };
    entry.count++;
    return { success: true };
  },
};
```

---

### Step 9 — Test it end-to-end

Test these cases in order:

1. **Happy path** — POST with `description: "dark neon purple"`, `skinId: "base"`.
   Expect: valid JSON response with `tokens.colors.accent` being a purple shade.

2. **Validation** — Manually return `{ colors: { canvas: "not-a-color" } }` from the mock.
   Expect: 422 response, `error: "token_validation_failed"`.

3. **Font restriction** — Prompt with "use Comic Sans".
   Expect: the Zod `AllowedFonts` enum rejects it, falls back to no font change.

4. **Rate limit** — Fire 11 requests quickly.
   Expect: 11th returns 429.

5. **Plan gate** — Call as a free-plan user.
   Expect: 403 `upgrade_required`.

6. **Live preview** — In the browser, generate a skin and verify the preview iframe updates instantly before saving.

---

### Checklist Before Shipping

- [ ] `ANTHROPIC_API_KEY` is in `.env.local` and production environment
- [ ] `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` set (or swap rate limiter)
- [ ] Zod schema in `lib/skins/tokens-schema.ts`
- [ ] API route at `app/api/skins/ai-generate/route.ts`
- [ ] `useAiSkinGenerate` hook wired into `<SkinCustomizer>`
- [ ] `loadGoogleFont()` called on every font token that arrives
- [ ] Save-to-DB path tested with `source: 'ai_generated'`
- [ ] Plan gate tested for free users
- [ ] Rate limit tested in staging
- [ ] Error states shown in UI (upgrade required, rate limited, failed)

---

🎯 Target: Claude API (claude-sonnet-4-6)
💡 Optimized with XML-free dense instruction, allowed-value enums to prevent hallucination, contrast rules to prevent inaccessible outputs, and two locked few-shot examples that pattern-lock the exact JSON shape the API route expects.
