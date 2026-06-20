# Cladly — Brand Guidelines

> **Product:** Link-in-bio for growing and owning your audience  
> **Domain:** `cladly.bio`  
> **Last updated:** June 2026  
> **Companion doc:** `link-in-bio-exploration.md` (product strategy & skin specs)

---

## 1. Brand Foundation

### Name

| Field             | Value                                                          |
| ----------------- | -------------------------------------------------------------- |
| **Wordmark**      | Cladly                                                         |
| **Pronunciation** | CLAD-lee                                                       |
| **Etymology**     | _Clad_ (dressed, layered) + _-ly_ (friendly product suffix)    |
| **Never**         | CLADLY all-caps in prose; "Clad.ly" with a dot in the wordmark |

### One-liner

> **Grow Your Presence. Own Your Audience.**

### Elevator pitch

Cladly brings all your social profiles, content, and important links together in one beautiful page. Make it easier for people to discover, follow, and connect with you — wherever they find you online. **Cladly is for everyone** — whether you want to go viral, grow a side project, or simply own one link that works everywhere.

### Brand metaphor

```
Your presence  →  One page  →  Your audience
Everywhere        cladly.bio     Owned, not rented
```

Users **grow from one link** — a hub that looks as good as their content and works across every platform they show up on.

### Hierarchy

| Layer       | What it is                  | Example                           |
| ----------- | --------------------------- | --------------------------------- |
| **Cladly**  | Company + product brand     | "Built with Cladly"               |
| **Skin**    | Profession skin (codename)  | Atelier, Terminal, Encore, Rounds |
| **Profile** | User's public page          | `cladly.bio/alex`                 |

**Rule:** Marketing says **Cladly**. Users say **"I'm on Atelier"** or **"My Terminal page"** — never "Cladly designer theme."

---

## 2. Positioning & Messaging

### Positioning statement

For **anyone** who wants to grow online and own their audience, **Cladly** is the link-in-bio platform that helps them **get discovered and look credible** — unlike Linktree and Beacons, which give everyone the same generic list.

### Audience

**Cladly is for everyone.** No single “type” of user — students, hobbyists, professionals, brands, and people chasing their first million followers all share the same product.

Skins let you *look* the part. Examples:

| Who might use it | Skin     | Why it fits                               |
| ---------------- | -------- | ----------------------------------------- |
| Anyone starting out | Base     | Clean default for any link-in-bio          |
| People going viral  | Stage    | Bold CTAs and drop-ready layout            |
| Portfolio showcase  | Atelier  | Editorial, gallery-grade presentation      |
| Tech & projects     | Terminal | Dev-friendly monospace aesthetic           |
| Booking & trust     | Rounds   | Calm, professional, appointment-ready      |

### Message pillars

| Pillar                | Copy direction                                      |
| --------------------- | --------------------------------------------------- |
| **Audience ownership** | Own your link, your data, your first impression    |
| **One hub**           | Every profile, post, and link in one beautiful page |
| **Credible**          | Looks like a mini site, not a link dump             |
| **Fast**              | Live in under 3 minutes                             |

### Taglines (use by context)

| Context           | Line                                              |
| ----------------- | ------------------------------------------------- |
| **Master**        | Grow Your Presence. Own Your Audience.            |
| **Homepage hero** | Your audience is growing. Your bio link should too.   |
| **vs Linktree**   | Same one link. A page people actually want to click. |
| **Signup**        | Claim your link. Add your profiles. Go live.      |
| **Pro upsell**    | Your link. Your analytics. Your audience.         |

### Words we use / avoid

| Use                        | Avoid                                         |
| -------------------------- | --------------------------------------------- |
| Skin, page, presence       | Template, theme (in user-facing UI)           |
| Audience, grow, connect    | Influencer (unless specific context)          |
| Page, profile              | Site, website (overpromises)                  |
| Beautiful, credible        | Generic, list, bullet points                  |

---

## 3. Domains & URLs

| Asset                  | URL                                     | Status                |
| ---------------------- | --------------------------------------- | --------------------- |
| **Primary**            | `cladly.bio`                            | Register at launch    |
| **Short redirect**     | `clad.bio`                              | Register if available |
| **Marketing**          | `cladly.bio` (root) or `www.cladly.bio` | TBD at deploy         |
| **Profiles**           | `cladly.bio/{username}`                 | Default free URL      |
| **Pro custom**         | User CNAME → `custom.cladly.bio`        | Pro tier              |
| **Skin landing pages** | `cladly.bio/for-designers` etc.         | SEO                   |

### Username rules

- Lowercase, 3–30 chars, `[a-z0-9_-]`
- Reserved: `admin`, `api`, `www`, `app`, `help`, `support`, skin slugs (`atelier`, `terminal`, …)

### Social handles (target)

| Platform    | Handle                    |
| ----------- | ------------------------- |
| X / Twitter | `@cladly` or `@cladlybio` |
| Instagram   | `@cladly` or `@cladlybio` |
| GitHub org  | `cladly`                  |
| Email       | `hello@cladly.bio`        |

---

## 4. Voice & Tone

### Personality

| Trait            | Expression                                                            |
| ---------------- | --------------------------------------------------------------------- |
| **Assured**      | Short sentences. No hype exclamation marks.                           |
| **Professional** | Respect the user's craft — designer, doctor, engineer.                |
| **Warm**         | Humanist, not corporate. Not playful/cute.                            |
| **Precise**      | "Skin" and "profession" mean specific things — use them consistently. |

### Tone by surface

| Surface          | Tone             | Example                                         |
| ---------------- | ---------------- | ----------------------------------------------- |
| Marketing        | Confident, clear | "Four professions. Four experiences. One link." |
| Onboarding       | Guiding, minimal | "Add your portfolio link. We'll show it first." |
| Dashboard        | Utility, calm    | "3 clicks this week · Top link: Book a call"    |
| Rounds (medical) | Extra sober      | No jokes. Disclaimers always visible.           |
| Terminal (dev)   | Dry, direct      | "Pin a repo. Ship your links."                  |

### Sample microcopy

| Moment           | Copy                                                          |
| ---------------- | ------------------------------------------------------------- |
| Empty bio        | Tell visitors what you do in one line.                        |
| First publish    | You're live at cladly.bio/{username}                          |
| Skin switch      | Switching to Terminal will reset layout defaults. Links stay. |
| Free badge       | Made with Cladly                                              |
| Pro remove badge | Remove Cladly branding                                        |
| Error 404        | This page isn't live yet.                                     |
| Rounds footer    | Not for emergencies. Call 911 or your local emergency number. |

---

## 5. Logo & Mark

### Direction (pre-Figma)

**Concept:** A single **layer fold** — two offset rectangles suggesting a skin/wrapper being applied. Minimal geometry, works at 16px favicon.

```
┌──────────┐
│ ┌────────┼──┐
│ │        │  │   ← top layer "wraps" over base
└─┼────────┘  │
  └───────────┘
```

| Variant         | Use                                         |
| --------------- | ------------------------------------------- |
| **Wordmark**    | Cladly in brand sans — default              |
| **Mark only**   | Fold icon — favicon, app icon, avatar badge |
| **Mark + word** | Nav, footer, OG images                      |
| **Reversed**    | White on dark (Terminal marketing blocks)   |

### Clear space

Height of the "C" in Cladly = minimum padding on all sides.

### Don't

- Stretch, rotate, or add gradients to the mark
- Use the fold icon as a generic "layers" clipart with 5+ layers
- Place wordmark on busy photography without a scrim

---

## 6. Color System

### 6.1 Master brand (Cladly app + marketing)

The **Cladly shell** (dashboard, marketing, auth) uses a neutral, profession-agnostic palette. Skins own their profile-page colors.

| Token                 | Hex       | Use                                  |
| --------------------- | --------- | ------------------------------------ |
| `--clad-ink`          | `#0F1419` | Primary text, wordmark               |
| `--clad-ink-muted`    | `#536471` | Secondary text                       |
| `--clad-surface`      | `#FFFFFF` | Cards, modals                        |
| `--clad-canvas`       | `#F7F8FA` | App background                       |
| `--clad-border`       | `#E8ECF0` | Dividers, inputs                     |
| `--clad-accent`       | `#2563EB` | Primary buttons, links (Cladly blue) |
| `--clad-accent-hover` | `#1D4ED8` | Button hover                         |
| `--clad-success`      | `#059669` | Published, live states               |
| `--clad-warning`      | `#D97706` | Draft, unsaved                       |
| `--clad-error`        | `#DC2626` | Errors                               |

**Cladly accent rationale:** Blue = trust + neutral across professions. Skins never inherit this on public profiles — only in the app chrome.

### 6.2 Dark mode (dashboard only)

| Token                 | Hex       |
| --------------------- | --------- |
| `--clad-canvas-dark`  | `#0F1419` |
| `--clad-surface-dark` | `#1A2332` |
| `--clad-border-dark`  | `#2F3B4D` |
| `--clad-ink-dark`     | `#F7F9FC` |

Public profile pages follow **skin** light/dark — not dashboard theme.

### 6.3 Skin palettes (public profiles)

Each skin ships fixed defaults; user can override **accent only** on Free/Pro.

#### Atelier — `skin.atelier`

| Token          | Hex       | Notes                      |
| -------------- | --------- | -------------------------- |
| Background     | `#FAFAF9` | Warm off-white             |
| Foreground     | `#1C1917` | Stone-900                  |
| Muted          | `#78716C` | Stone-500                  |
| Accent default | `#B45309` | Amber-700 — user swappable |
| Card           | `#FFFFFF` | Subtle shadow              |

#### Terminal — `skin.terminal`

| Token          | Hex       | Notes                  |
| -------------- | --------- | ---------------------- |
| Background     | `#0D1117` | GitHub-adjacent dark   |
| Foreground     | `#E6EDF3` |                        |
| Muted          | `#8B949E` |                        |
| Accent default | `#3FB950` | Green — user swappable |
| Card           | `#161B22` | Border `#30363D`       |

#### Encore — `skin.encore`

| Token          | Hex       | Notes                                    |
| -------------- | --------- | ---------------------------------------- |
| Background     | `#0A0A0A` | Near black                               |
| Foreground     | `#FAFAFA` |                                          |
| Muted          | `#A3A3A3` |                                          |
| Accent default | `#E11D48` | Rose — or extracted from cover art (Pro) |
| Card           | `#171717` |                                          |

#### Rounds — `skin.rounds`

| Token          | Hex       | Notes              |
| -------------- | --------- | ------------------ |
| Background     | `#F8FAFC` | Clinical light     |
| Foreground     | `#0F172A` | Slate-900          |
| Muted          | `#64748B` |                    |
| Accent default | `#1E40AF` | Navy — trustworthy |
| Card           | `#FFFFFF` | Border `#E2E8F0`   |

### 6.4 Accent picker (user)

Offer 8 presets per skin + hex input on Pro. Never allow background/foreground override on Free (keeps quality bar).

---

## 7. Typography

### 7.1 Cladly brand / app UI

| Role                       | Font                | Weight        | Fallback  |
| -------------------------- | ------------------- | ------------- | --------- |
| **Display / marketing H1** | **Instrument Sans** | 600           | system-ui |
| **UI / body**              | **Inter**           | 400, 500, 600 | system-ui |
| **Mono / code**            | **JetBrains Mono**  | 400, 500      | monospace |

Load via Google Fonts or self-host on Vercel.

| Element         | Size               | Line height       |
| --------------- | ------------------ | ----------------- |
| Marketing H1    | 48–56px / 3–3.5rem | 1.1               |
| Marketing H2    | 32–36px            | 1.2               |
| Body            | 16px               | 1.5               |
| Small / caption | 13px               | 1.4               |
| Button          | 14px               | 1 — medium weight |

### 7.2 Skin typography (public profiles)

| Skin         | Heading               | Body              | Accent / labels                    |
| ------------ | --------------------- | ----------------- | ---------------------------------- |
| **Atelier**  | Playfair Display 600  | Inter 400         | Inter 500 small caps for labels    |
| **Terminal** | Inter 600             | Inter 400         | JetBrains Mono 400 for link labels |
| **Encore**   | **Syne** 700          | Inter 400         | Syne 600 for CTAs                  |
| **Rounds**   | **Source Sans 3** 600 | Source Sans 3 400 | Source Sans 3 500                  |

**Rule:** Max 2 families per skin. No user font picker in v1.

---

## 8. Layout & Spacing

### Grid

- **Profile max-width:** 430px (mobile-first column)
- **Marketing max-width:** 1120px container
- **Base unit:** 4px — all spacing multiples of 4

### Spacing scale

| Token      | Value |
| ---------- | ----- |
| `space-1`  | 4px   |
| `space-2`  | 8px   |
| `space-3`  | 12px  |
| `space-4`  | 16px  |
| `space-6`  | 24px  |
| `space-8`  | 32px  |
| `space-12` | 48px  |
| `space-16` | 64px  |

### Radius

| Token         | Value  | Use                  |
| ------------- | ------ | -------------------- |
| `radius-sm`   | 6px    | Inputs, tags         |
| `radius-md`   | 10px   | Link cards           |
| `radius-lg`   | 16px   | Profile card, modals |
| `radius-full` | 9999px | Avatars, pills       |

### Elevation

| Level                  | Shadow                        |
| ---------------------- | ----------------------------- |
| Card (Atelier, Rounds) | `0 1px 3px rgba(0,0,0,.06)`   |
| Card hover             | `0 4px 12px rgba(0,0,0,.08)`  |
| Modal                  | `0 16px 48px rgba(0,0,0,.12)` |
| Terminal / Encore      | 1px border instead of shadow  |

---

## 9. UI Components (Design System)

### Buttons

| Variant       | Style                                                    |
| ------------- | -------------------------------------------------------- |
| **Primary**   | `clad-accent` bg, white text, radius-md, 44px min height |
| **Secondary** | white bg, `clad-border` border, `clad-ink` text          |
| **Ghost**     | transparent, accent text on hover                        |
| **Skin CTA**  | Uses skin accent on public profiles only                 |

### Link cards (profile)

```
┌─────────────────────────────────────┐
│  [icon]  Portfolio              →   │
└─────────────────────────────────────┘
```

- Full-width, 52px min height, radius-md
- Icon left (20px), chevron right
- Thumbnail variant on Atelier (64px square left)

### Inputs

- 44px height, radius-sm, `clad-border` border
- Focus: 2px ring `clad-accent` at 40% opacity
- Label above, 13px muted

### Avatar

- Circle, 80px default on profiles (96px Atelier hero option)
- 2px border `clad-border` or skin-muted

### Badges / pills

| Badge                  | Style                              |
| ---------------------- | ---------------------------------- |
| Availability (Atelier) | `Open for projects` — success pill |
| Live                   | green dot + "Live"                 |
| Pro                    | `clad-accent` subtle bg            |
| Skin name in dashboard | monospace slug optional            |

### Free tier footer (public profile)

```
Made with Cladly
```

- 12px, skin-muted color, centered
- Links to `cladly.bio` — removed on Pro

---

## 10. Skin Visual Identity (Summary)

| Skin      | Codename     | Mood            | Layout signature               |
| --------- | ------------ | --------------- | ------------------------------ |
| Designer  | **Atelier**  | Editorial, airy | Hero + thumbnail grid          |
| Developer | **Terminal** | Dark, precise   | Monospace link stack           |
| Musician  | **Encore**   | Bold, cinematic | Cover art + Listen CTA         |
| Doctor    | **Rounds**   | Calm, clinical  | Photo + credentials + Book CTA |

### Skin picker (signup + marketing)

Show four cards:

```
┌─────────────┐  ┌─────────────┐
│  Atelier    │  │  Terminal   │
│  Designer   │  │  Developer  │
│  [preview]  │  │  [preview]  │
└─────────────┘  └─────────────┘
```

- Card shows **codename** large, profession small beneath
- Mini live preview GIF or static mock per skin
- Selected state: 2px `clad-accent` ring

### Switching skins

- Allowed anytime; widget data preserved where compatible
- Warn: layout and default slot order may change
- Preview before confirm (Phase 3)

---

## 11. Marketing Site

### Homepage structure

1. **Nav** — Logo | Skins | Pricing | Log in | Get started
2. **Hero** — Headline + profession picker (4 cards) + email CTA
3. **Before/after** — Generic link list vs Cladly skin
4. **Skin showcase** — Tab per codename with device mockup
5. **How it works** — 3 steps
6. **Pricing** — Free vs Pro
7. **FAQ**
8. **Footer**

### Hero copy

**Headline:** The link-in-bio that already knows what you do.  
**Sub:** Pick Designer, Developer, Musician, or Doctor. Get a page that fits — in under 3 minutes.  
**CTA:** Start free →

### OG / social share

| Field            | Value                                  |
| ---------------- | -------------------------------------- |
| `og:title`       | Cladly — Profession-native link-in-bio |
| `og:description` | Grow Your Presence. Own Your Audience.  |
| `og:image`       | 1200×630 — wordmark + 4 skin swatches  |
| Theme color      | `#2563EB`                              |

### SEO pages

| Path              | Title                                        |
| ----------------- | -------------------------------------------- |
| `/for-designers`  | Link in bio for designers — Cladly Atelier   |
| `/for-developers` | Link in bio for developers — Cladly Terminal |
| `/for-musicians`  | Link in bio for musicians — Cladly Encore    |
| `/for-doctors`    | Link in bio for doctors — Cladly Rounds      |

---

## 12. Dashboard & App Chrome

### Navigation

- Left sidebar (desktop) / bottom tab (mobile)
- Items: **Page** · **Links** · **Skin** · **Analytics** (Pro) · **Settings**
- Skin codename shown with colored dot matching skin accent

### Page preview

- Center: live mobile frame (375px)
- Toggle skin / device not in v1
- "Open live page" opens `cladly.bio/{username}` in new tab

### Empty states

- Illustration: minimal line art of fold mark (brand icon)
- One action button, no clutter

---

## 13. Motion

| Interaction     | Spec                            |
| --------------- | ------------------------------- |
| Button hover    | 150ms ease, brightness filter   |
| Link card hover | 150ms translateY(-1px) + shadow |
| Page transition | 200ms fade (dashboard)          |
| Skin picker     | 300ms scale 0.98 → 1 on select  |
| Profile publish | subtle success toast, 3s        |

**No** parallax, bounce, or retro effects. Encore may use slow cover-art ken-burns (optional, Pro).

---

## 14. Imagery & Iconography

### Photography

- Real professionals, diverse, in work context
- Atelier: studio, screens, sketchbooks
- Terminal: desk, keyboard — no hacker clichés
- Encore: stage, studio — not stock "headphones DJ"
- Rounds: practice settings — no surgery gore

### Icons

- **Library:** Lucide React — consistent 1.5px stroke
- **Skin slot icons:** Lucide mapped per slot (no emoji in production UI — emojis in exploration doc are placeholders only)

### Illustrations

- Geometric, line-based, `clad-ink` on `clad-canvas`
- Used for empty states and marketing — not on user profiles

---

## 15. Email & Notifications

| Email       | Subject line                         |
| ----------- | ------------------------------------ |
| Welcome     | Welcome to Cladly — pick your Skin   |
| Published   | You're live at cladly.bio/{username} |
| Pro receipt | Cladly Pro — thanks for subscribing  |
| Magic link  | Sign in to Cladly                    |

**From:** `Cladly <hello@cladly.bio>`  
**Footer:** Cladly · cladly.bio · Unsubscribe

---

## 16. Legal & Compliance (Rounds)

- Skin name **Rounds** — never "DoctorApp" in product branding
- Required footer on `skin.rounds` profiles (default on)
- Cladly logo on Rounds pages uses **navy** accent context — not playful blue
- Marketing to doctors: sober photography, no before/after patient imagery

---

## 17. Tailwind Config Reference

```js
// tailwind.config — excerpt
theme: {
  extend: {
    colors: {
      clad: {
        ink: '#0F1419',
        muted: '#536471',
        canvas: '#F7F8FA',
        surface: '#FFFFFF',
        border: '#E8ECF0',
        accent: '#2563EB',
        'accent-hover': '#1D4ED8',
      },
      skin: {
        atelier: { bg: '#FAFAF9', fg: '#1C1917', accent: '#B45309' },
        terminal: { bg: '#0D1117', fg: '#E6EDF3', accent: '#3FB950' },
        encore: { bg: '#0A0A0A', fg: '#FAFAFA', accent: '#E11D48' },
        rounds: { bg: '#F8FAFC', fg: '#0F172A', accent: '#1E40AF' },
      },
    },
    fontFamily: {
      sans: ['Inter', 'system-ui', 'sans-serif'],
      display: ['Instrument Sans', 'Inter', 'sans-serif'],
      mono: ['JetBrains Mono', 'monospace'],
    },
    borderRadius: {
      sm: '6px',
      md: '10px',
      lg: '16px',
    },
  },
},
```

---

## 18. CSS Variables (Skin renderer)

```css
/* Applied on public profile root — e.g. data-skin="atelier" */
[data-skin="atelier"] {
  --skin-bg: #fafaf9;
  --skin-fg: #1c1917;
  --skin-muted: #78716c;
  --skin-accent: var(--user-accent, #b45309);
  --skin-card: #ffffff;
  --skin-font-heading: "Playfair Display", serif;
  --skin-font-body: "Inter", sans-serif;
}
```

User accent overrides `--user-accent` only.

---

## 19. Brand Checklist (Launch)

- [ ] Register `cladly.bio`
- [ ] Favicon: fold mark SVG (16, 32, 180, 512)
- [ ] OG image template
- [ ] Wordmark SVG (light + dark)
- [ ] Four skin preview mockups (mobile)
- [ ] "Made with Cladly" badge SVG
- [ ] Email templates in Resend
- [ ] Claim `@cladly` / `@cladlybio` on X and Instagram
- [ ] Google Fonts subset loaded per skin (performance)

---

## 20. Quick Reference Card

```
BRAND     Cladly
DOMAIN    cladly.bio/{username}
TAGLINE   Grow Your Presence. Own Your Audience.
SKINS     Atelier · Terminal · Encore · Rounds
ACCENT    #2563EB (app) — per-skin on profiles
FONTS     Instrument Sans + Inter (app)
VOICE     Assured, professional, warm
METAPHOR  Clad = dressed in your profession's skin
```

---

_Cladly brand guidelines v1.0 — June 2026._
