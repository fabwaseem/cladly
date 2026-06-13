---
name: Robust Skins Architecture
overview: "Migrate Cladly from 14 hardcoded skin components to a two-layer token architecture (JSON SkinTokens + CSS variable runtime) while preserving per-skin structural chrome. Full 4-phase rollout: foundation, customizer UI, AI generation, and advanced features."
todos:
  - id: phase1-types
    content: Create lib/skins/tokens.ts, tokens-schema.ts, resolve-tokens.ts with --skin-* to --clad-* bridge and legacy accentColor/fontId merge
    status: completed
  - id: phase1-definitions
    content: Extract lib/skins/definitions/*.tokens.ts for all 14 skins + index registry with assertSkinTokenCoverage()
    status: completed
  - id: phase1-db
    content: Add SkinCustomization Prisma model, migration, extend BioProfile/ProfileDto/serialize-profile/services
    status: completed
  - id: phase1-refactor-blocks
    content: Refactor block-tokens.ts and SkinBlocks to derive styling from resolved SkinTokens
    status: completed
  - id: phase1-shell
    content: Create skin-token-shell.tsx and migrate all 14 skin components to read CSS vars (structural chrome unchanged)
    status: completed
  - id: phase1-verify
    content: Visual regression on 14 demo profiles + npm run build
    status: completed
  - id: phase2-customizer-config
    content: Add SkinCustomizerConfig per skin with editable surfaces and presets
    status: completed
  - id: phase2-api-ui
    content: Build customize API route, SkinCustomizer dashboard UI, postMessage live preview, plan gating stub
    status: completed
  - id: phase3-ai
    content: Add AI SDK, /api/skins/ai-generate route, Zod validation, customizer AI panel with rate limiting
    status: completed
  - id: phase4-advanced
    content: Shareable draft URLs, preset gallery, business multi-preset schema, registry consolidation, dead code cleanup
    status: completed
isProject: false
---

# Robust Skins Architecture Plan

## Goal

Replace the current **scattered, hardcoded** skin styling (`accentColor` + per-skin Tailwind + 8 config maps) with a **normalized token schema** that enables per-user customization, live preview, and safe AI generation — without losing the profession-specific structural chrome that makes each skin distinct (Terminal CRT window, Lens hero, Stage marquee, etc.).

---

## Current vs Target

```mermaid
flowchart LR
  subgraph today [Today]
    Profile1["Profile.skinId + accentColor + fontId"]
    SkinComp1["14 hardcoded skin components"]
    BlockTokens1["block-tokens.ts maps"]
    CSS1["skin-block-themes.css"]
    Profile1 --> SkinComp1
    SkinComp1 --> BlockTokens1
    BlockTokens1 --> CSS1
  end

  subgraph target [Target]
    Profile2["Profile + SkinCustomization JSON"]
    Defs["lib/skins/definitions/*.tokens.ts"]
    Resolver["resolveTokens()"]
    Vars["tokensToCssVars() → --skin-* / --clad-*"]
    SkinComp2["14 skin shells read CSS vars"]
    Blocks2["SkinBlocks derives block tokens"]
    Profile2 --> Resolver
    Defs --> Resolver
    Resolver --> Vars
    Vars --> SkinComp2
    Vars --> Blocks2
  end
```

**What stays the same (by design):**

- 14 server React skin components with unique structural markup ([`components/skins/terminal-skin.tsx`](components/skins/terminal-skin.tsx), [`lens-skin.tsx`](components/skins/lens-skin.tsx), etc.)
- Structural block pipeline: layouts, zones, spans, rhythm, variants ([`lib/skins/layouts.ts`](lib/skins/layouts.ts), [`block-variants.ts`](lib/skins/block-variants.ts), [`zones.ts`](lib/skins/zones.ts))
- `SkinBlocks` → `BlockRenderer` shared rendering path ([`components/skins/shared/skin-blocks.tsx`](components/skins/shared/skin-blocks.tsx))

**What changes:**

- All **visual** decisions (colors, fonts, radii, backgrounds, spacing) move into `SkinTokens` JSON
- User overrides persist in a new `SkinCustomization` table
- Skins read `var(--skin-*)` / bridged `var(--clad-*)` instead of hardcoded hex/Tailwind colors
- Customizer + AI produce validated `Partial<SkinTokens>` — never TSX

---

## Key Architectural Decisions

| Decision                 | Choice                                                                 | Rationale                                                                                                                                             |
| ------------------------ | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Token source of truth    | `SkinTokens` TS interface + Zod                                        | Type-safe authoring; runtime validation for AI + DB writes                                                                                            |
| CSS injection            | `style={{}}` on shell + `.skin-blocks-root`                            | SSR-compatible, instant live preview, no build step                                                                                                   |
| CSS var naming           | Introduce `--skin-*`, **bridge** to existing `--clad-*`                | Avoid breaking Tailwind utilities (`text-clad-ink`, `bg-clad-surface`) and [`skin-block-themes.css`](app/skin-block-themes.css)                       |
| Structural chrome        | Keep per-skin components                                               | User confirmed; Terminal/Lens/Stage markup is not tokenizable                                                                                         |
| `accentColor` / `fontId` | Resolver merges legacy Profile fields into tokens                      | Backward-compatible; deprecate gradually after customizer ships                                                                                       |
| Customization storage    | Separate `SkinCustomization` table (1:1 per profile+skin)              | Cleaner than JSONB column on Profile; supports `source`, `label`, AI metadata                                                                         |
| Plan gating              | Stub `getUserPlanTier()` returning `"free"` until billing is real      | [`billing-view.tsx`](components/dashboard/views/billing-view.tsx) is mock data today                                                                  |
| Registry duplication     | Single `SKIN_DEFINITIONS` registry consumed by server + client preview | Fixes manual sync between [`registry.tsx`](components/skins/registry.tsx) and [`phone-preview-skin.tsx`](components/dashboard/phone-preview-skin.tsx) |

---

## New File Structure

```
lib/skins/
  tokens.ts                    # SkinTokens interfaces
  tokens-schema.ts             # Zod partial schemas (AI + API validation)
  resolve-tokens.ts            # resolveTokens(), tokensToCssVars(), clad bridge
  customizer-config.ts         # SkinCustomizerConfig per skin
  access.ts                    # Plan gating rules (stub tier lookup)
  ai-generate.ts               # System prompt + client helper
  definitions/
    index.ts                   # SKIN_DEFINITIONS registry + coverage assert
    base.tokens.ts
    terminal.tokens.ts
    ... (14 total)
    base.customizer.ts         # editable surfaces + presets
  hooks/
    use-skin-token-preview.ts  # postMessage listener for live preview

components/skins/
  shared/
    skin-token-shell.tsx       # Injects cssVars + data-skin-shell + background
    skin-blocks.tsx            # Updated: resolve tokens, not static maps

prisma/schema.prisma           # SkinCustomization model
app/api/skins/
  customize/route.ts           # GET/PUT customization
  ai-generate/route.ts         # Phase 3
components/dashboard/
  skin-customizer/             # Phase 2 panel components
```

---

## Phase 1 — Foundation (Weeks 1–2)

**Outcome:** Zero visible change. Architecture in place. All 14 skins have token definitions.

### 1.1 Define token types and validation

Create [`lib/skins/tokens.ts`](lib/skins/tokens.ts) per the architecture doc (`SkinColorTokens`, `SkinTypographyTokens`, `SkinLayoutTokens`, `SkinBackgroundTokens`, `SkinTokens`).

Create [`lib/skins/tokens-schema.ts`](lib/skins/tokens-schema.ts) with `SkinTokensPartialSchema` for partial merges (AI + user saves).

### 1.2 Build resolver and CSS bridge

Create [`lib/skins/resolve-tokens.ts`](lib/skins/resolve-tokens.ts):

```typescript
resolveTokens(skinDefaults, userCustomization?, profileLegacy?)
  // merge order: defaults ← userCustomization ← legacy { accentColor, fontId }
tokensToCssVars(tokens) → Record<string, string>  // --skin-* vars
tokensToCladBridge(tokens) → Record<string, string>  // maps --skin-* → --clad-* for blocks
```

Legacy bridge rules:

- `profile.accentColor` → `colors.accent` (if no user override)
- `profile.fontId` → map via existing [`getProfileFont()`](lib/fonts/profile-font-meta) into `typography.fontDisplay` / `fontBody`

Helper mappers from doc: `blockShapeToRadius`, `blockSpacingToPadding`, `contentWidthToValue`.

### 1.3 Extract token definitions for all 14 skins

Create `lib/skins/definitions/<skin>.tokens.ts` by mining:

- [`lib/skins/block-tokens.ts`](lib/skins/block-tokens.ts) — colors, radii, fonts per skin
- Each skin component's inline styles (e.g. Terminal `#070a07` canvas, scanline overlay)
- [`baseSkinShellStyle()`](lib/skins/block-tokens.ts) for base skin shell vars

Create [`lib/skins/definitions/index.ts`](lib/skins/definitions/index.ts):

- `SKIN_TOKEN_REGISTRY: Record<string, SkinTokens>`
- `getSkinTokens(skinId)` with fallback to `skin.base`
- `assertSkinTokenCoverage()` — throws if any live skin in [`SKINS`](lib/skins/registry.ts) lacks tokens (mirrors [`assertDemoCoverage()`](scripts/demo-profiles/specs.ts))

### 1.4 Refactor block-tokens.ts to derive from registry

Replace the static `SKIN_BLOCK_TOKENS` map with:

```typescript
export function getSkinBlockTokens(skinId: string): SkinBlockTokens {
  const tokens = getSkinTokens(skinId);
  return skinTokensToBlockTokens(tokens); // derive surface, ink, radii, etc.
}
```

Keep `skinBlockTokenStyle()` signature; internally call `resolveTokens()` + bridge. This unifies shell and block styling from one source.

### 1.5 Database: SkinCustomization model

Add to [`prisma/schema.prisma`](prisma/schema.prisma):

```prisma
model SkinCustomization {
  id         String   @id @default(cuid())
  profileId  String
  profile    Profile  @relation(fields: [profileId], references: [id], onDelete: Cascade)
  skinId     String
  colors     Json?
  typography Json?
  layout     Json?
  background Json?
  source     String   @default("user")  // user | ai_generated | preset
  label      String?
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  @@unique([profileId, skinId])
  @@index([profileId])
}
```

Run `prisma migrate dev`.

### 1.6 Extend data layer

- Add `skinCustomization` to [`BioProfile`](lib/skins/types.ts) and [`ProfileDto`](lib/api/types.ts)
- Load customization in [`lib/services/profile.ts`](lib/services/profile.ts) when building bio page profile
- Add serialization in [`lib/api/serialize-profile.ts`](lib/api/serialize-profile.ts)
- Add Zod fields to [`lib/validations/profile.ts`](lib/validations/profile.ts) for customization PATCH

### 1.7 Shared shell wrapper + migrate skin components

Create [`components/skins/shared/skin-token-shell.tsx`](components/skins/shared/skin-token-shell.tsx):

- Accepts `skinId`, `profile`, `children`, optional shell-specific `className` / decorative elements
- Calls `resolveTokens(getSkinTokens(skinId), profile.skinCustomization, profile)`
- Injects `tokensToCssVars()` + background styles (grid/gradient/solid)
- Sets `data-skin-shell` for Phase 2 live preview

Migrate skins incrementally (base first as reference in [`base-skin.tsx`](components/skins/base-skin.tsx)):

- Replace hardcoded `bg-[#070a07]`, `text-[#c8d6c8]` with `style={{ color: "var(--skin-ink)", backgroundColor: "var(--skin-canvas)" }}`
- Keep structural elements (Terminal window chrome, scanlines, Lens hero extraction via `excludeBlockIds`)
- Remove per-skin accent var setup (`--tsk-accent`) — resolver sets `--skin-accent`, bridge maps to `--clad-accent`

Update [`SkinBlocks`](components/skins/shared/skin-blocks.tsx) to pass resolved tokens:

```typescript
const tokens = resolveTokens(getSkinTokens(profile.skinId), profile.skinCustomization, profile);
style={tokensToCladBridge(tokens)}
```

### 1.8 Verification

- Visual regression: compare all 14 demo profiles before/after (seed via [`scripts/seed-skin-demos.ts`](scripts/seed-skin-demos.ts))
- `npm run build` passes
- `assertSkinTokenCoverage()` passes at import time
- Existing `accentColor` + `fontId` on profiles still work via legacy bridge

---

## Phase 2 — Customizer UI (Weeks 3–4)

**Outcome:** Pro users edit tokens with instant preview; free users apply presets.

### 2.1 Per-skin customizer config

Create `lib/skins/definitions/<skin>.customizer.ts` + aggregate in [`customizer-config.ts`](lib/skins/customizer-config.ts):

- `editableColors`, `fontOptions`, `editableLayout`, `editableBackground`, `presets[]`
- Start with 3–4 skins (base, terminal, encore, rounds); expand to all 14

### 2.2 Plan gating stub

Create [`lib/skins/access.ts`](lib/skins/access.ts):

- `SKIN_ACCESS` rules from doc
- `getUserPlanTier(userId)` → `"free"` stub (wire to billing model later)
- `canEditToken(tier, tokenCategory)` helper

### 2.3 API routes

`app/api/skins/customize/route.ts`:

- `GET` — fetch customization for profile+skin
- `PUT` — validate with Zod, upsert `SkinCustomization`, require auth + ownership
- `DELETE` — reset to skin defaults

### 2.4 Customizer UI

New dashboard section (extend [`skin-view.tsx`](components/dashboard/views/skin-view.tsx) or new tab):

```
SkinCustomizer
  ├── PreviewPane (existing PhonePreview + token injection)
  ├── Tabs: Colors | Typography | Layout | Background
  ├── PresetPicker (free tier)
  ├── Save / Reset actions
  └── ProGate overlay for freeform editing
```

Reuse patterns from [`page-settings-panel.tsx`](components/dashboard/views/page-settings-panel.tsx) (accent picker, font select).

### 2.5 Live preview via postMessage

- Add `data-skin-shell` on shell wrapper (Phase 1)
- Client hook `useSkinTokenPreview()` listens for `SKIN_TOKEN_UPDATE` messages
- Customizer posts `tokensToCssVars(merged)` on every change — no server round trip
- Load Google Fonts on-demand when typography changes (utility in `lib/skins/font-loader.ts`)

### 2.6 Migrate appearance settings

Gradually move `accentColor` + `fontId` controls from Page Settings into Skin Customizer. Keep Profile fields as legacy fallback in resolver until migration complete.

---

## Phase 3 — AI Skin Generation (Weeks 5–6)

**Outcome:** Users describe a vibe; LLM returns validated partial tokens; instant preview; save with `source: 'ai_generated'`.

### 3.1 Add AI provider dependency

Add SDK (e.g. `@anthropic-ai/sdk` or Vercel AI SDK) to [`package.json`](package.json). Env var: `ANTHROPIC_API_KEY` (or chosen provider).

### 3.2 API route

`app/api/skins/ai-generate/route.ts`:

- Auth required; rate-limit per user (in-memory or DB counter)
- Load active skin defaults from `SKIN_TOKEN_REGISTRY`
- System prompt from [`lib/skins/ai-generate.ts`](lib/skins/ai-generate.ts) (constrained font list, color rules)
- Parse JSON → `SkinTokensPartialSchema.parse()`
- Return `{ tokens: Partial<SkinTokens> }` or 422 on failure

### 3.3 Customizer AI panel

- Text input: "Describe your vibe"
- Generate → preview via postMessage
- Apply → saves to `SkinCustomization` with `source: 'ai_generated'`
- Regenerate / Refine flows (append refinement to prompt)
- Pro-gated via `SKIN_ACCESS.aiGeneration`

### 3.4 Safety

- Zod validation before any render or DB write
- Reject unknown keys; clamp numeric ranges
- Never `eval()` or execute LLM output as code

---

## Phase 4 — Advanced (Week 7+)

- **Preset gallery:** featured/community looks per skin (admin-seeded `SkinCustomization` rows with `source: 'preset'`)
- **Shareable URL:** encode token state as base64 query param on preview route (`?draft=<encoded>`)
- **Business tier:** multiple named presets per profile (schema change: drop `@@unique([profileId, skinId])`, add `isActive` flag)
- **Schema versioning:** `SkinTokens.version` + migration function when fields change
- **Consolidate registries:** single `SKIN_DEFINITIONS` object with `{ meta, tokens, customizer, component }` — reduces 8-file-per-skin onboarding to 2–3 files
- **Cleanup:** remove dead `BioProfile.links` consumers, unused layout modes, [`block-helpers.ts`](lib/skins/block-helpers.ts)

---

## Skin Migration Order (Phase 1)

Migrate visual tokens shell-by-shell; structural markup untouched:

| Priority | Skin            | Complexity | Notes                                                         |
| -------- | --------------- | ---------- | ------------------------------------------------------------- |
| 1        | `skin.base`     | Low        | Reference implementation; already uses `baseSkinShellStyle()` |
| 2        | `skin.terminal` | Medium     | Accent var bridge prototype                                   |
| 3        | `skin.encore`   | Medium     | Gradient/glow tokens                                          |
| 4        | `skin.rounds`   | Low        | Light palette                                                 |
| 5–14     | Remaining 10    | Varies     | Batch after pattern proven                                    |

Token extraction checklist per skin:

1. Canvas/surface/ink colors from component + block-tokens
2. Typography from block-tokens `fontDisplay`/`fontBody` + shell classes
3. Layout: `blockShape` from dominant variant in [`block-variants.ts`](lib/skins/block-variants.ts)
4. Background: grid/gradient/solid from shell inline styles
5. Verify demo profile at [`scripts/demo-profiles/specs.ts`](scripts/demo-profiles/specs.ts) looks identical

---

## Risk Mitigation

- **Visual regressions:** Token extraction is tedious; use demo profile screenshots as baseline
- **Dual font systems:** Resolver must merge `fontId` + `typography` without conflict; document precedence
- **CSS specificity:** Keep `[data-skin="..."]` rules in [`skin-block-themes.css`](app/skin-block-themes.css) working via `--clad-*` bridge; migrate CSS to `var(--skin-*)` incrementally
- **Preview SSR mismatch:** Phone preview uses client dynamic imports — ensure `skinCustomization` flows through [`phone-preview.tsx`](components/dashboard/phone-preview.tsx)
- **No billing yet:** Gate UI only; don't block saves on tier until billing is wired

---

## Success Criteria

| Phase | Done when                                                                                                       |
| ----- | --------------------------------------------------------------------------------------------------------------- |
| 1     | All 14 skins render identically via token resolver; `SkinCustomization` table exists; build passes              |
| 2     | User can change accent/canvas/font/block-shape with live preview; changes persist and appear on public bio page |
| 3     | AI generates valid partial tokens from text prompt; saved with `source: 'ai_generated'`                         |
| 4     | Shareable draft URLs work; business multi-preset schema ready                                                   |
