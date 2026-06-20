# Cladly Platform Guide — A to Z

> **Last updated:** June 2026  
> **Domain:** [cladly.bio](https://cladly.bio)  
> **Companion docs:** `cladly-brand.md`, `cladly-skin-system-architecture.md`, `billing-and-pricing.md`, `cladly-ai-skin-prompt-and-guide.md`

---

## Table of contents

1. [What is Cladly?](#1-what-is-cladly)
2. [Product hierarchy & URLs](#2-product-hierarchy--urls)
3. [Who Cladly is for](#3-who-cladly-is-for)
4. [Getting started](#4-getting-started)
5. [Public bio pages](#5-public-bio-pages)
6. [Dashboard overview](#6-dashboard-overview)
7. [Blocks system](#7-blocks-system)
8. [Skins system](#8-skins-system)
9. [Customization](#9-customization)
10. [AI features](#10-ai-features)
11. [Analytics & Insights](#11-analytics--insights)
12. [Audience](#12-audience)
13. [Billing, plans & Cladly credits](#13-billing-plans--cladly-credits)
14. [Blog](#14-blog)
15. [Admin panel](#15-admin-panel)
16. [Tech stack](#16-tech-stack)
17. [Glossary](#17-glossary)

---

## 1. What is Cladly?

**Cladly** is a link-in-bio platform **for everyone** — anyone who wants to get discovered, build a following, and **own their audience** — not just collect links.

Instead of a generic list of URLs (like Linktree or Beacons), Cladly gives you a **beautiful, profession-aware public page** at:

```
https://cladly.bio/{username}
```

Each page is built from:

- A **skin** — a visual template tuned to your profession (designer, developer, musician, doctor, etc.)
- **Blocks** — links, buttons, media, forms, products, and more
- **Customization** — colors, fonts, layout, SEO, and optional AI assistance

### One-liner

> **Grow Your Presence. Own Your Audience.**

### Core value proposition

| Pillar | What it means |
|--------|----------------|
| **One hub** | Socials, content, booking links, and CTAs in one place |
| **Credible** | Looks like a mini-site, not a link dump |
| **Profession-aware** | Skins and defaults match how you actually work |
| **Audience ownership** | Newsletter, contact forms, analytics — data stays with you |
| **AI-assisted** | Generate page content, SEO, and custom skins in minutes |

---

## 2. Product hierarchy & URLs

### Three layers

| Layer | What it is | Example |
|-------|------------|---------|
| **Cladly** | Company + product brand | “Built with Cladly” |
| **Skin** | Visual template codename | Atelier, Terminal, Encore |
| **Profile** | User’s public page | `cladly.bio/alex` |

Users say *“I'm on Atelier”* — marketing says **Cladly**.

### Main routes

| Area | Route | Purpose |
|------|-------|---------|
| Marketing home | `/` | Landing, pricing, signup CTA |
| Sign up | `/signup` | Email/password or Google |
| Log in | `/login` | Returning users |
| Onboarding | `/onboarding` | First-time setup wizard |
| Bio page | `/{username}` | Public link-in-bio page |
| Dashboard | `/dashboard` | Edit page (MyLink) |
| Audience | `/dashboard/audience` | Subscribers & contact inbox |
| Insights | `/dashboard/insight` | Analytics |
| Billing | `/dashboard/billing` | Plans & credits |
| Settings | `/dashboard/settings` | Account & security |
| Blog | `/blog` | SEO content hub |
| Blog post | `/blog/{slug}` | Individual article |
| Admin | `/admin` | Internal ops (admin role only) |
| Legal | `/privacy-policy`, `/terms-of-service`, `/refund-policy` | Policies |

### Dynamic assets

| Asset | URL |
|-------|-----|
| Bio OG image | `/api/og/{username}` |
| Blog index OG | `/api/og/blog` |
| Blog post OG | `/api/og/blog/{slug}` |
| Site OG | `/opengraph-image` |
| Blog RSS | `/blog/rss.xml` |

---

## 3. Who Cladly is for

**Everyone.** Cladly is not limited to influencers, freelancers, or any one profession. If you want one link that works everywhere you show up online — to get famous, grow a brand, share your work, or simply look credible — Cladly is for you.

### Skin examples (optional styling — not audience limits)

Skins are visual templates. Pick whichever fits your vibe:

| Example use | Typical skin | What it highlights |
|-------------|--------------|-------------------|
| Getting started | Base | Clean all-purpose hub |
| Going viral / drops | Stage, Encore | Bold CTAs, hype layout |
| Portfolio | Atelier, Lens | Visual, editorial presentation |
| Tech & code | Terminal | Developer aesthetic |
| Booking & trust | Rounds, Brief | Professional, calm layout |
| Menu & local biz | Plate | Hospitality-style listings |
| Courses & teaching | Chalk | Educational layout |
| Writing & newsletter | Verse | Long-form, literary feel |

### Profile types

Every profile is either:

- **Personal** — individual creator or professional
- **Business** — brand, studio, or organization

This affects schema.org metadata on the public page (`Person` vs `Organization`).

### Professions

80+ profession presets help onboarding suggest the right skin and AI context. Users can also pick **Other** and enter free text.

---

## 4. Getting started

### Sign up & authentication

- **Email + password** with email verification (OTP)
- **Google OAuth** one-click sign-in
- **Better Auth** powers sessions, rate limiting, and account security
- Deleted accounts can be **reactivated** within a grace period
- Restricted states: banned, suspended, email not verified

### Onboarding wizard (`/onboarding`)

New users without a profile are redirected here from the dashboard.

| Step | What happens |
|------|----------------|
| 1. Claim your link | Choose a unique `username` (validated, reserved words blocked) |
| 2. About you | Display name, bio, profile type, profession |
| 3. Pick a plan | Optional Paddle checkout for Pro or Studio (when billing enabled) |
| 4. Polish your page | Optional **AI page enhance** + **AI skin generation** |
| 5. You're set | Redirect to dashboard |

The first profile is created with a **profession-suggested skin** (e.g. designers → Atelier).

### First publish

Pages start as **drafts**. Toggle **Publish** in the dashboard to make `cladly.bio/{username}` public. Owners can preview drafts; visitors see an unpublished CTA.

---

## 5. Public bio pages

### Rendering pipeline

1. Load profile + blocks from PostgreSQL
2. Resolve **skin tokens** (defaults + user customization)
3. Load Google Fonts for display/body typography
4. Inject CSS variables (`--skin-*`) via `ProfileThemeShell`
5. Render skin React component (header + block list)
6. Track views/clicks via signed tokens (owner views excluded)

### Visibility states

| State | Visitor sees | Owner sees |
|-------|--------------|------------|
| Published | Full live page | Full live page |
| Draft | “Page not published” CTA | Live preview + draft banner |
| Admin disabled | Moderation message | Moderation notice + edit access |

### Draft skin preview

Owners can preview unsaved skin changes via a signed `?draft=` URL without affecting the live page.

### SEO on bio pages

Each profile supports full meta control (see [Customization → Page SEO](#page-seo)). Defaults fall back to display name + bio. Dynamic OG images are generated at `/api/og/{username}` using the profile’s accent color, name, and bio.

### Structured data

Public pages emit **ProfilePage** JSON-LD with `Person` or `Organization` as the main entity.

---

## 6. Dashboard overview

### Top navigation

| Tab | Route | Purpose |
|-----|-------|---------|
| **MyLink** | `/dashboard` | Edit page content, skin, SEO |
| **Audience** | `/dashboard/audience` | Subscribers & contact submissions |
| **Insight** | `/dashboard/insight` | Traffic analytics |
| **Billing** | `/dashboard/billing` | Subscription & Cladly credits |
| **Settings** | `/dashboard/settings` | Account, password, delete account |

### MyLink sub-tabs

| Sub-tab | Purpose |
|---------|---------|
| **Blocks** | Add, edit, reorder, enable/disable blocks |
| **Skins** | Pick built-in skin or custom preset |
| **Customize** | Token editor (colors, fonts, layout, background) |
| **Page SEO** | Meta tags, OG, Twitter cards, favicon |
| **Settings** | Publish toggle, hide branding, page options |

### Live preview

A **phone-frame preview** updates in real time as you edit blocks, skins, and customization. During AI enhance, a preview state shows proposed changes before apply.

### Multi-page (Studio plan)

Studio users can run up to **5 profiles** (draft + live combined). A **profile switcher** in the dashboard header switches between pages.

---

## 7. Blocks system

Blocks are the content units on a bio page. Each block has a **type**, **config** (JSON), **sort order**, and **enabled** flag.

- **Max blocks per page:** 40
- **Reorder:** drag-and-drop in dashboard
- **Duplicate:** one-click copy (respects per-type caps)
- **Enable/disable:** hide without deleting

### Block categories & types (22 total)

#### Essentials

| Type | Name | Description |
|------|------|-------------|
| `link` | Link | Single link button; 30+ platform presets (Instagram, TikTok, YouTube, GitHub, Calendly, etc.) |
| `linkGroup` | Links Group | Titled section with multiple links |
| `button` | Button | CTA with fill / outline / soft variants |
| `buttonGroup` | Buttons Group | Multiple CTAs, stack or grid layout |
| `text` | Text | Heading, subheading, or paragraph |
| `divider` | Divider | Line, dots, or spacing |
| `banner` | Banner | Announcement strip |
| `quote` | Quote | Testimonial or pull quote |
| `stats` | Stats | Number showcase (followers, clients, etc.) |
| `faq` | FAQ | Accordion Q&A |
| `social` | Social Icons | Icon row for social profiles (**max 1 per page**) |

#### Media & Embeds

| Type | Name | Description |
|------|------|-------------|
| `image` | Image | Single image with optional caption and link |
| `gallery` | Portfolio | Image grid |
| `video` | Video | YouTube or Vimeo embed |
| `music` | Music | Spotify or SoundCloud embed |
| `map` | Map | Embedded map |

#### Commerce & Booking

| Type | Name | Description |
|------|------|-------------|
| `embed` | Embed | Generic iframe embed |
| `product` | Product | Product card with price and buy link |
| `download` | Download | File download card |

#### Audience & Forms (Pro+)

| Type | Name | Description |
|------|------|-------------|
| `newsletter` | Newsletter | Email capture → Audience tab (**max 1 per page**) |
| `contact` | Contact Form | Message form → Audience tab (**max 1 per page**) |
| `countdown` | Countdown | Event or launch timer |

### Platform-aware links

Link blocks use a **platform picker** — select Instagram, X, TikTok, etc., enter your `@handle`, and Cladly builds the correct URL automatically.

### Per-block appearance

Individual blocks can override accent/style via appearance settings, layered on top of skin defaults.

### Plan gating

- **Newsletter** and **Contact** blocks require **Pro** or higher
- All other block types are available on Launch (free)

---

## 8. Skins system

Skins are Cladly’s profession-targeted visual templates. Each skin is a **React component + token definition** — not just a color swap.

### Built-in skins (14)

| ID | Name | Profession |
|----|------|------------|
| `skin.base` | Base | Everyone (default) |
| `skin.terminal` | Terminal | Developers |
| `skin.atelier` | Atelier | Designers |
| `skin.encore` | Encore | Musicians |
| `skin.rounds` | Rounds | Doctors |
| `skin.lens` | Lens | Photographers |
| `skin.plate` | Plate | Chefs |
| `skin.brief` | Brief | Lawyers |
| `skin.form` | Form | Fitness coaches |
| `skin.chalk` | Chalk | Educators |
| `skin.stage` | Stage | Creators |
| `skin.ledger` | Ledger | Finance |
| `skin.blueprint` | Blueprint | Architects |
| `skin.verse` | Verse | Writers |

**Launch (free) plan** includes 5 starter skins: Base, Terminal, Atelier, Encore, Rounds.  
**Pro+** unlocks all 14 skins.

### How skins work (architecture)

```
Skin defaults (tokens.ts)
        ↓
User customization (SkinCustomization in DB)
        ↓
resolveTokens() → CSS variables (--skin-*)
        ↓
Skin React component renders header + BlockRenderer
```

See `docs/cladly-skin-system-architecture.md` for the full two-layer token model.

### Token categories

| Category | Examples |
|----------|----------|
| **Colors** | canvas, surface, ink, accent, border, shadow |
| **Typography** | display font, body font, mono font, scale |
| **Layout** | avatar shape/size, block roundness, spacing, content width, header layout, motion level |
| **Background** | solid, gradient, pattern, noise, image |
| **Custom** | Skin-specific fields (e.g. Terminal scanline intensity) |

### Skin customizer (Pro+)

The **Customize** tab opens a token editor:

| Tab | Controls |
|-----|----------|
| Colors | 14 grouped color tokens with pickers |
| Typography | Display, body, mono font selectors (Google Fonts) |
| Layout | Avatar, block shape, spacing, header layout, motion |
| Background | Type + parameters (gradient stops, pattern, image upload) |
| Custom | Skin-specific extra fields |

Actions:

- **Save preset** — stores customization as a reusable skin preset
- **Reset** — revert to skin defaults
- **Draft preview** — shareable URL for unsaved changes
- **Live preview** — phone frame updates instantly

### Custom skin presets

Saved presets get IDs like `custom.{customizationId}`. They render through their **base skin’s component** with overridden tokens.

| Plan | Custom presets |
|------|----------------|
| Launch | 0 |
| Pro | 1 |
| Studio | Unlimited |

### Block zones & variants

Each skin defines:

- **Zones** — where blocks render (hero, primary, tail)
- **Variants** — per-block-type visual style (e.g. link pill vs card)
- **Grid shells** — wrapper layout classes per skin

This is why the same Link block looks different on Terminal vs Atelier.

### AI skin generation (Pro+, 2 credits)

Describe a look in natural language → Cladly generates valid token JSON.

- **20+ style presets** for one-click creative directions (e.g. “Neon Tokyo”, “Warm Editorial”)
- Output is validated through Zod schema + normalization
- Applied directly in the skin customizer or during onboarding
- See `docs/cladly-ai-skin-prompt-and-guide.md`

---

## 9. Customization

### Profile fields (Blocks tab header)

| Field | Notes |
|-------|-------|
| Username | Unique, URL slug; reserved words blocked |
| Display name | Shown on page header and OG |
| Bio | Short description under name |
| Avatar | Cloudinary upload |
| Profile type | Personal or Business |
| Profession | 80+ presets or free-text “Other” |
| Publish toggle | Draft vs live |

### Page SEO

The **Page SEO** tab controls how your page appears in search and social shares.

#### Search / meta

| Field | Limit |
|-------|-------|
| SEO title | 70 chars |
| SEO description | 320 chars |
| SEO keywords | comma-separated |
| Canonical URL | optional override |
| Robots | noindex / nofollow toggles |

#### Open Graph (Facebook, LinkedIn, iMessage)

| Field | Notes |
|-------|-------|
| OG title | Falls back to SEO title |
| OG description | Falls back to SEO description |
| OG image | Upload or auto `/api/og/{username}` |
| OG type | default `website` |
| OG locale | default `en_US` |

#### Twitter / X cards

| Field | Notes |
|-------|-------|
| Card type | default `summary_large_image` |
| Title, description, image | Override OG defaults |
| Twitter site handle | e.g. `@username` |

#### Browser chrome

| Field | Notes |
|-------|-------|
| Favicon | Custom favicon upload |
| Theme color | Browser UI tint |

**Live SEO preview** shows Google and social card mockups as you edit.

### Page settings

| Setting | Plan |
|---------|------|
| Publish / unpublish | All |
| Hide Cladly branding | Pro+ |
| Custom domain | Studio (planned) |

### Media uploads

All image uploads go through **Cloudinary**:

| Context | Used for |
|---------|----------|
| Avatar | Profile photo |
| Block asset | Image/gallery blocks |
| SEO OG | Social share image |
| SEO Twitter | Twitter card image |
| Favicon | Browser tab icon |

Flow: request signed upload URL → upload to Cloudinary → save URL on profile/block.

---

## 10. AI features

Cladly AI is powered by **OpenAI** (default model: `gpt-5.4-mini`). Features consume **Cladly credits** from your plan allowance + any purchased top-ups.

### Cladly credits

| Concept | Detail |
|---------|--------|
| **Allowance** | Plan-based credit bank (not monthly reset for free; replenished on subscription) |
| **Top-ups** | One-time credit packs via Paddle |
| **Burst limit** | 10 AI calls per hour (abuse protection) |
| **Reservation** | Credits reserved before call, charged on success, refunded on failure |

| Plan | Credits |
|------|---------|
| Launch | 10 lifetime |
| Pro (monthly) | 50 |
| Pro (yearly) | 100 |
| Studio (monthly) | 200 |
| Studio (yearly) | 400 |

### AI feature matrix

| Feature | Credits | Min plan | What it does |
|---------|---------|----------|--------------|
| **Page enhance** | 3 | Launch | Generates bio copy + full block set from profile context |
| **SEO generation** | 1 | Launch | Writes SEO title, description, keywords, OG, Twitter fields |
| **Skin generation** | 2 | Pro | Natural language → custom skin tokens |
| **Blog generation** | 0 (admin) | Admin only | Full blog post draft from topic + corpus |
| **Blog topic suggest** | 0 (admin) | Admin only | Suggests topic + writing brief avoiding duplicates |

### Page enhance (AI block generation)

**Where:** Dashboard Enhance modal, onboarding polish step  
**API:** `POST /api/profile/enhance` → preview → `POST /api/profile/enhance/apply`

What it generates:

- Refined bio text
- A complete set of blocks: links, buttons, text, dividers, banners, quotes, FAQ, stats, social, groups
- Respects existing **newsletter** and **contact** blocks (read-only — AI writes around them)

Flow:

1. Send profile context (name, bio, profession, existing blocks)
2. AI returns structured block JSON
3. Preview in phone frame
4. Apply replaces/merges blocks on confirmation

### SEO generation

**Where:** Page SEO tab → “Generate with AI”  
**API:** `POST /api/profile/seo-generate`

Generates all SEO fields in one pass, aware of existing values for refinement. Results populate the SEO form for review before save.

### Skin generation

**Where:** Skin customizer → AI panel  
**API:** `POST /api/skins/ai-generate`

Input: natural language description or style preset  
Output: validated `SkinTokens` JSON applied to the customizer live.

### Blog AI (admin only)

Not charged to user credits — logged in admin AI usage dashboard.

| Feature | API | Purpose |
|---------|-----|---------|
| Generate post | `POST /api/admin/blog/generate` | Full MDX article from topic + instructions |
| Suggest topic | `POST /api/admin/blog/suggest-topic` | Fills topic + brief; skips existing post titles |
| Rewrite post | Same generate API with `existingPost` | Revises current draft from instructions |

Blog generation uses a **compact corpus** (titles, outlines, slugs — not full bodies) for style matching and deduplication. Internal links are sanitized server-side to **published posts only**.

---

## 11. Analytics & Insights

### What gets tracked

| Event | Data captured |
|-------|---------------|
| **Page view** | IP, user agent, referrer, referrer host, country (ISO-2), device type, timestamp |
| **Link click** | Block ID, title, platform, URL snapshot, same geo/device fields |
| **Newsletter signup** | Email, country, source block |
| **Contact submission** | Name, email, message, country |

Owner views from the same IP as last login are **excluded** from analytics.

### Tracking implementation

- Public pages load lightweight client trackers
- Events sent via `sendBeacon` to signed endpoints:
  - `POST /api/track/view`
  - `POST /api/track/click`
- HMAC tokens prevent spoofing; rate limits prevent abuse
- Referrers normalized (e.g. `l.instagram.com` → `instagram.com`)

### Insight dashboard (`/dashboard/insight`)

**Date ranges:** 7D · 30D · 90D · All time  
(History limits vary by plan — see [Billing](#13-billing-plans--cladly-credits))

#### KPI cards

| Metric | Description |
|--------|-------------|
| Page views | Total profile loads |
| Link clicks | Outbound clicks on tracked blocks |
| CTR | Clicks ÷ views |
| Unique visitors | Distinct visitors in period |
| % change | vs previous equivalent period |

#### Charts & breakdowns

| Widget | Plan |
|--------|------|
| Daily traffic chart (views + clicks) | All |
| Peak hours heatmap | Pro+ |
| Top performing links | All |
| Top referrers | Pro+ |
| Recent activity feed | All |

---

## 12. Audience

The **Audience** tab (`/dashboard/audience`) is your owned contact layer — separate from platform analytics.

### Subscribers (newsletter block)

- Email addresses collected from the newsletter block
- Growth chart (12 months)
- Recent subscriber list with signup date and country

### Contact submissions (contact block)

- Inbox of messages from the contact form block
- Name, email, message, timestamp

### Audience metrics

| Metric | Description |
|--------|-------------|
| Total subscribers | All-time count |
| New this month | Recent growth |
| Growth rate | Month-over-month |
| Unique visitors (30d) | Traffic context |
| Device breakdown | Mobile / desktop / tablet |
| Country breakdown | Top geographies |
| Traffic sources | Where visitors come from |

### Export

**CSV export** of subscribers (Pro+) via `GET /api/audience/export`.

---

## 13. Billing, plans & Cladly credits

Payments powered by **Paddle** (subscriptions + one-time credit packs).

### Plan tiers

| Internal ID | Marketing name | Monthly | Yearly |
|-------------|----------------|---------|--------|
| `free` | **Launch** | $0 | — |
| `pro` | **Pro** | $7/mo | $67/yr |
| `business` | **Studio** | $19/mo | $182/yr |

### Feature comparison

| Feature | Launch | Pro | Studio |
|---------|--------|-----|--------|
| Bio pages | 1 | 1 | 5 |
| Starter skins (5) | ✓ | ✓ | ✓ |
| All 14 skins | — | ✓ | ✓ |
| Custom skin presets | 0 | 1 | Unlimited |
| Color / font / layout editing | — | ✓ | ✓ |
| Background types | — | ✓ | ✓ |
| Hide Cladly branding | — | ✓ | ✓ |
| Newsletter & contact blocks | — | ✓ | ✓ |
| Audience dashboard + CSV | — | ✓ | ✓ |
| Analytics history | 7 days | 90 days | All time |
| Advanced analytics (referrers, peak hours) | — | ✓ | ✓ |
| AI page enhance & SEO | ✓ | ✓ | ✓ |
| AI skin generation | — | ✓ | ✓ |
| Cladly credits | 10 lifetime | 50/mo (100/yr) | 200/mo (400/yr) |
| Custom domain | — | — | Planned |
| API access | — | — | Planned |

> When `BILLING_ENABLED=false` (beta), feature gates behave as Studio but credit limits stay at Launch levels.

### Billing dashboard

- Current plan and renewal date
- Upgrade / downgrade via Paddle checkout
- Manage subscription (Paddle customer portal)
- Buy credit top-up packs
- Credit usage summary

### Webhooks

Paddle webhooks at `/api/webhooks/paddle` handle subscription lifecycle, credit pack purchases, and billing event audit logging.

---

## 14. Blog

Cladly runs a public **SEO blog** at `/blog` plus an **admin CMS** for content.

### Public blog

| Route | Purpose |
|-------|---------|
| `/blog` | Paginated index, featured posts, search |
| `/blog/{slug}` | Full article (MDX rendered) |
| `/blog/category/{category}` | Category archive |
| `/blog/rss.xml` | RSS feed |
| `/blog/sitemap.xml` | Sitemap (via blog sitemap module) |

Posts include:

- Title, description, author, reading time
- Category and tags
- Related posts
- Bottom CTA to sign up for Cladly
- JSON-LD (`BlogPosting`, breadcrumbs)
- Auto-generated OG images

Content is stored in **PostgreSQL** (migrated from original MDX files). GFM markdown supports tables, headings, lists, blockquotes, and internal links.

### Admin blog CMS (`/admin/blog`)

| Feature | Detail |
|---------|--------|
| List view | All posts with status, category, dates |
| Create / edit | Full form with metadata + MDX editor |
| MDX editor | Rich text toolbar, source mode, image upload |
| Images | Cloudinary upload with orphan cleanup on save/cancel/delete |
| Taxonomy | Categories and tags (create on the fly) |
| Draft / published | Drafts hidden from public routes |
| **Generate with AI** | Full post from topic + instructions |
| **Suggest with AI** | Auto-fills topic + writing brief |
| **Rewrite with AI** | Revises existing draft from instructions |

AI generation uses existing published posts as an **allowlist** for internal backlinks — invalid links are stripped server-side.

---

## 15. Admin panel

Access: users with **admin role** (Better Auth admin plugin).

| Section | Route | Capabilities |
|---------|-------|--------------|
| Dashboard | `/admin` | Users, revenue, MRR, churn, growth charts |
| Users | `/admin/users` | Search, filter, export CSV |
| User detail | `/admin/users/{id}` | Overview, pages, billing, sessions, actions |
| Subscriptions | `/admin/subscriptions` | List, revenue, coupons |
| AI usage | `/admin/ai-usage` | Token/cost tracking by feature |
| Pages | `/admin/pages` | All bio pages with filters |
| Page detail | `/admin/pages/{id}` | Analytics, moderation |
| Blog | `/admin/blog` | Full CRUD + AI generation |

### User admin actions

- Impersonate (open user’s dashboard)
- Suspend / ban (with reason and expiry)
- Adjust AI credits (+/−)
- Reset password
- Transfer pages between users
- Delete user

### Page admin actions

- Disable / enable (moderation)
- Feature / unfeature (homepage showcase)
- Clone page to new username
- Delete page
- Open in editor (impersonates owner)

---

## 16. Tech stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16 (App Router, React Server Components) |
| Language | TypeScript 5 |
| UI | React 19, Tailwind CSS 4, Radix UI |
| Animation | Motion |
| Icons | Phosphor Icons |
| State | TanStack React Query, Zustand, React Hook Form |
| Drag & drop | @dnd-kit |
| Auth | Better Auth + Prisma adapter |
| Database | PostgreSQL + Prisma 7 |
| Payments | Paddle |
| AI | OpenAI API |
| Email | Nodemailer (OTP, transactional) |
| Media | Cloudinary |
| Charts | Recharts |
| Blog MDX | MDXEditor, next-mdx-remote, remark-gfm |
| OG images | next/og (ImageResponse) |
| Testing | Node test runner + tsx |

### Key architectural patterns

- **Server components** for bio pages — visitors never download editor code
- **Token-based skins** — JSON tokens → CSS variables → declarative components
- **Signed tracking tokens** — analytics without requiring visitor auth
- **Plan gating** — enforced server-side (`requireFeature`) + client UX (`usePlanGate`)
- **Credit reservation** — AI calls reserve credits atomically before upstream request

---

## 17. Glossary

| Term | Definition |
|------|------------|
| **Bio page** | Public link-in-bio page at `cladly.bio/{username}` |
| **Block** | Content unit on a bio page (link, image, form, etc.) |
| **Skin** | Visual template with profession-specific design tokens |
| **Token** | A configurable design value (color, font, spacing, etc.) |
| **Preset** | Saved skin customization the user can reuse |
| **Cladly credits** | Currency for AI features |
| **Launch / Pro / Studio** | Marketing names for free / pro / business tiers |
| **Corpus** | Compact index of existing blog posts used by blog AI |
| **OG image** | Social share preview image (1200×630) |
| **Profile** | Database record for one bio page (username, skin, blocks, SEO) |
| **Draft** | Unpublished page or unsaved skin preview |
| **Audience** | Subscribers + contact submissions owned by the user |
| **Insight** | Traffic analytics dashboard |

---

## Related internal docs

| Doc | Topic |
|-----|-------|
| `cladly-brand.md` | Brand voice, messaging, visual identity |
| `cladly-skin-system-architecture.md` | Skin token pipeline deep dive |
| `cladly-layout-system-architecture.md` | Future bento/grid layout plans |
| `cladly-ai-skin-prompt-and-guide.md` | AI skin generation prompt reference |
| `billing-and-pricing.md` | Canonical pricing & credit rules |
| `link-in-bio-exploration.md` | Product strategy & competitive positioning |
