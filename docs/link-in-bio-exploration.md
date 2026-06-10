# Link-in-Bio — Product Exploration Doc

> **Status:** Research / pre-validation  
> **Last updated:** June 10, 2026  
> **Positioning:** Profession-native link-in-bio — not retro, not generic  
> **Product name:** **Cladly** — `cladly.bio` (see `docs/cladly-brand.md`)

---

## 1. Executive Summary

**The idea:** A link-in-bio platform where you don't pick a "template" — you pick your **profession**. Each theme is a fully designed experience for how that role actually presents online: what they link to, how they look credible, and what widgets matter.

**The wedge:** Linktree and Beacons compete on features (analytics, commerce, integrations). They all look the same. **Nobody owns "I am a designer / developer / musician / doctor" as a first-class product decision at signup.**

**Why it's interesting:**
- Link-in-bio market: **$1.2B–$1.6B** (2024), ~13–14% CAGR to 2033 ([DataIntelo](https://dataintelo.com/report/link-in-bio-platform-market))
- **70M+ creators** still use dedicated tools ([AstroLink](https://www.astrolink.io/blog/are-link-in-bio-tools-still-relevant-2025/))
- Professionals (not just influencers) need one link: therapists, doctors, freelancers, musicians, engineers
- Vertical SaaS wins on **opinionated defaults** — the theme pre-fills the right link types, copy, and layout

**Revenue thesis:** 500–2,000 paying professionals at $8–15/mo → **$4K–$30K MRR** solo-founder range.

**Not building:** Retro/nostalgia themes, MySpace aesthetics, guestbooks, or competing with [retrolink.bio](https://retrolink.bio/).

---

## 2. Problem Statement

### What exists today

| Tool | Strength | Gap for professionals |
|------|----------|------------------------|
| [Linktree](https://linktr.ee) | Ubiquitous, fast | Generic; designer and doctor get the same beige list |
| [Beacons](https://beacons.ai) | Commerce, email | Creator-store first; weak "credibility" layouts |
| [Carrd](https://carrd.co) | Flexible | DIY burden; no profession-specific defaults |
| [about.me](https://about.me) | Personal branding | Dated; not mobile-native for IG/TikTok bio traffic |
| [Stan Store](https://stan.store) | Selling | Overkill if you just need trust + booking + portfolio |

### What professionals actually need

| Role | Bio job-to-be-done | Wrong default (generic link-in-bio) |
|------|-------------------|-------------------------------------|
| **Designer** | Show work, process, availability | Link list with no visual hierarchy |
| **Developer** | Projects, GitHub, hire me / blog | Looks like a marketing landing page |
| **Musician** | Listen, tour, press, merch | No "now playing" or release hierarchy |
| **Doctor** | Credentials, book, patient info | Feels casual; trust signals missing |

> Generic tools answer: *"Where should I send people?"*  
> Profession themes answer: *"How should a [designer] look when someone lands from Instagram?"*

---

## 3. Product Vision

### One-liner

> **Pick your profession. Get a link-in-bio that already knows what you do.**

### Product principles

1. **Profession-first, not theme-first** — signup asks "What do you do?" not "Pick a color"
2. **Opinionated defaults** — each skin ships with pre-configured link slots, copy prompts, and widget order
3. **Credible on mobile** — 90%+ of bio traffic is phone; every skin is mobile-proofed
4. **Fast setup** — live page in under 3 minutes with sensible placeholders
5. **Expandable skin library** — new professions = new skins, same engine

### Core user flow

```
Sign up (Google / email)
  → "What's your profession?" (Designer / Developer / Musician / Doctor)
  → Assigned a Skin (unique codename — see Section 5)
  → Pre-filled link slots for that profession (editable)
  → Upload photo + short bio (guided prompts per profession)
  → Publish → cladly.bio/yourname
  → Paste in Instagram / LinkedIn / TikTok bio
```

**Time to value:** < 3 minutes

---

## 4. Skin System — Naming Convention

Themes are called **Skins**. Each skin has a **unique codename** — never "Designer Theme" or "Doctor Template."

### Naming rules

| Layer | Rule | Example |
|-------|------|---------|
| **Codename** | One evocative word. Memorable, professional, trademark-safe. | `Atelier` |
| **Slug** | Lowercase, no spaces. Used in URLs and code. | `atelier` |
| **Skin ID** | Namespaced for DB/API. | `skin.atelier` |
| **Profession tag** | Plain language for SEO and signup UI. | "For designers" |
| **Tagline** | One line: outcome, not features. | "Your portfolio, one tap away." |

**Pattern:**

```
skin.{slug}     →  Codename  →  "For {profession}s"
skin.atelier    →  Atelier   →  "For designers"
skin.terminal   →  Terminal  →  "For developers"
skin.encore     →  Encore    →  "For musicians"
skin.rounds     →  Rounds    →  "For doctors"
```

**Why codenames vs literal names:**
- Brandable ("I'm on Atelier" sounds better than "designer theme 3")
- Room to add variants later (`atelier.dark`, `atelier.minimal`) without renaming
- Consistent marketing: "Explore the Skins" not "Browse templates"
- Avoids medical/legal implication in product name (Rounds ≠ "DoctorApp")

### Launch skin roster (v1)

| Codename | Slug | Skin ID | Profession | Tagline |
|----------|------|---------|------------|---------|
| **Atelier** | `atelier` | `skin.atelier` | Designer | Your portfolio, one tap away. |
| **Terminal** | `terminal` | `skin.terminal` | Developer | Ship links like you ship code. |
| **Encore** | `encore` | `skin.encore` | Musician | One link for every stage. |
| **Rounds** | `rounds` | `skin.rounds` | Doctor | Trust-first. Booking-ready. |

### Future skin pipeline (v2+)

| Codename | Slug | Profession | Notes |
|----------|------|------------|-------|
| **Brief** | `brief` | Lawyer | Case intake, credentials, disclaimers |
| **Ledger** | `ledger` | Accountant / bookkeeper | Calendly, services, trust badges |
| **Lens** | `lens` | Photographer | Full-bleed gallery, packages |
| **Studio** | `studio` | Fitness coach | Programs, booking, transformations |
| **Draft** | `draft` | Writer | Newsletter, books, bylines |
| **Bench** | `bench` | Consultant | Case studies, calendar, LinkedIn |

**Naming source of truth:** Codenames are **single common English words** with a metaphorical fit to the profession — not puns, not abbreviations, not "Pro" suffixes.

---

## 5. Skin Specifications (Launch Four)

Each skin shares a **core engine** (profile, links, analytics) but differs in **layout, typography, default slots, and profession widgets**.

---

### 5.1 Atelier — `skin.atelier` (Designer)

**Persona:** Graphic designer, UI/UX designer, illustrator, brand designer  
**Vibe:** Editorial, whitespace, portfolio-forward  
**Reference feel:** Behance meets minimal agency site

| Element | Spec |
|---------|------|
| Layout | Hero image or featured project + grid link cards with thumbnails |
| Typography | Serif headline + clean sans body (e.g. Playfair + Inter) |
| Color default | Off-white bg, near-black text, one accent (user picks) |

**Default link slots (pre-created at signup):**

| Slot | Label | Icon |
|------|-------|------|
| 1 | Portfolio | 🎨 |
| 2 | Behance / Dribbble | ◆ |
| 3 | Book a call | 📅 |
| 4 | Services & pricing | 📋 |
| 5 | Instagram | 📷 |

**Profession widgets:**
- **Featured work** — 1–3 project cards (image, title, external URL)
- **Availability pill** — "Open for projects" / "Waitlist" / "Fully booked"
- **Tool stack** — optional tags (Figma, Webflow, etc.)

**Bio prompt:** *"What kind of design do you do, and who is it for?"*

---

### 5.2 Terminal — `skin.terminal` (Developer)

**Persona:** Software engineer, indie hacker, open-source maintainer, devrel  
**Vibe:** Dark mode default, monospace accents, terminal aesthetic without gimmicks  
**Reference feel:** GitHub profile + personal site

| Element | Spec |
|---------|------|
| Layout | Compact header (avatar, name, role) + link stack with monospace labels |
| Typography | Monospace for labels (JetBrains Mono) + sans for bio |
| Color default | `#0d1117` bg, green or cyan accent (GitHub-adjacent but not copied) |

**Default link slots:**

| Slot | Label | Icon |
|------|-------|------|
| 1 | GitHub | ⌘ |
| 2 | Latest project | 🚀 |
| 3 | Blog / writing | ✍️ |
| 4 | Hire me / consulting | 💼 |
| 5 | Twitter / X | 𝕏 |

**Profession widgets:**
- **Pinned repo** — GitHub repo card (stars, description) via API
- **Now building** — single highlighted project with status
- **Stack tags** — TypeScript, Rust, etc.

**Bio prompt:** *"What do you build, and what are you looking for (job, clients, collaborators)?"*

---

### 5.3 Encore — `skin.encore` (Musician)

**Persona:** Artist, band, DJ, producer, composer  
**Vibe:** Bold type, album-art hero, media-first  
**Reference feel:** Spotify artist page meets Linkfire

| Element | Spec |
|---------|------|
| Layout | Full-width cover image + "Listen" CTA above link list |
| Typography | Bold display font + clean sans |
| Color default | Dark bg pulled from cover art (or user accent) |

**Default link slots:**

| Slot | Label | Icon |
|------|-------|------|
| 1 | Spotify / Apple Music | 🎵 |
| 2 | Latest release | 💿 |
| 3 | Tour dates | 🎤 |
| 4 | Merch | 👕 |
| 5 | Press / EPK | 📎 |

**Profession widgets:**
- **Now playing** — Spotify embed (tap to play on mobile)
- **Next show** — date + venue + ticket link (manual or Songkick later)
- **Featured release** — artwork + streaming links

**Bio prompt:** *"Who are you, and what should new listeners play first?"*

---

### 5.4 Rounds — `skin.rounds` (Doctor)

**Persona:** Physician, specialist, dentist, therapist in private practice  
**Vibe:** Calm, trustworthy, accessible — clinical without being cold  
**Reference feel:** Modern practice website compressed to one screen

| Element | Spec |
|---------|------|
| Layout | Photo + credentials block + clear primary CTA (Book appointment) |
| Typography | Humanist sans (Source Sans 3, Nunito) — high readability |
| Color default | Soft white / light blue-gray, navy accent |

**Default link slots:**

| Slot | Label | Icon |
|------|-------|------|
| 1 | Book appointment | 📅 |
| 2 | Practice website | 🏥 |
| 3 | Patient portal | 🔐 |
| 4 | Insurance / new patients | 📋 |
| 5 | Google Maps | 📍 |

**Profession widgets:**
- **Credentials strip** — MD, board cert, years of practice (structured fields)
- **Hours / locations** — simple text block
- **Compliance footer** — "Not for emergencies. Call 911." (toggle, default on)

**Bio prompt:** *"Your specialty, where you practice, and what patients should do first."*

**Legal note:** Rounds is a **link aggregation page**, not a medical device. No diagnosis features. Prominent disclaimer. Consider ToS requiring licensed professionals only for medical skins.

---

## 6. Shared Platform Features (All Skins)

| Feature | Free | Pro |
|---------|------|-----|
| One skin (changeable) | ✓ | ✓ |
| Unlimited links | ✓ | ✓ |
| Avatar + bio | ✓ | ✓ |
| Profession widgets (per skin) | ✓ | ✓ |
| `cladly.bio/username` URL | ✓ | ✓ |
| Remove branding | — | ✓ |
| Custom domain | — | ✓ |
| Link click analytics | — | ✓ |
| Pin / highlight link | — | ✓ |
| Custom accent color | ✓ | ✓ |
| SEO meta (title, description) | — | ✓ |

**Not in v1:** E-commerce, email marketing, scheduling backend (link out to Calendly/Acuity), multi-page sites.

---

## 7. Competitive Positioning

```
                    Generic ←————————→ Profession-native
                         |
    Linktree ●           |
    Beacons  ●           |
    Carrd    ●           |
                         |
                         |        ● Cladly (Skin system)
                         |
    Retro/nostalgia      |
    retrolink.bio ●      |
```

**You win when the buyer says:** *"This looks like it was made for someone like me"* — not *"This has more features."*

| vs Linktree | vs Beacons | vs Carrd |
|-------------|------------|----------|
| They have 100 bland templates | They want you to sell merch | They make you design from scratch |
| You have 4 deep profession experiences | You help professionals look credible | You ship a complete page in 3 min |

---

## 8. Target Customers

### Primary (launch)

| Persona | Skin | Where they promote the link |
|---------|------|----------------------------|
| Freelance designer | Atelier | Instagram, Behance, Dribbble |
| Indie developer | Terminal | GitHub, X, dev.to |
| Independent musician | Encore | Instagram, TikTok, Spotify |
| Private-practice doctor | Rounds | Instagram, Google Business, LinkedIn |

### Secondary (post-launch)

- Photographers → Lens  
- Lawyers → Brief  
- Coaches → Studio  

### Anti-persona

- Influencers needing full storefront (→ Beacons / Stan)
- Enterprises needing SSO (→ Linktree enterprise)
- Users wanting full website builder (→ Webflow / Carrd)

---

## 9. MVP Scope

### Phase 1 — Launch (Weeks 1–5)

| Feature | Priority |
|---------|----------|
| Auth (Google + magic link) | P0 |
| Profession picker → skin assignment | P0 |
| **2 launch skins:** Atelier + Terminal | P0 |
| Link CRUD (add, reorder, icon, URL) | P0 |
| Avatar, bio, accent color | P0 |
| Public profile page `/{username}` | P0 |
| Mobile-responsive rendering | P0 |
| Skin config JSON renderer | P0 |

### Phase 2 — Complete roster (Weeks 6–8)

| Feature | Priority |
|---------|----------|
| Encore + Rounds skins | P0 |
| Profession widgets (per skin spec) | P0 |
| Stripe billing (Pro tier) | P0 |
| Remove branding | P1 |

### Phase 3 — Growth (Months 2–3)

| Feature | Priority |
|---------|----------|
| Custom domain | P1 |
| Analytics dashboard | P1 |
| GitHub repo widget (Terminal) | P1 |
| Spotify embed (Encore) | P1 |
| Skin preview before switch | P2 |
| "Featured profiles" gallery on homepage | P2 |

### Out of scope v1

- User-uploaded custom CSS/HTML  
- Theme marketplace / user-created skins  
- Built-in booking or payments  
- Native mobile apps  
- Retro or nostalgia skins  

---

## 10. Tech Stack

```
Frontend:     Next.js 15 (App Router) + Tailwind
Skins:        JSON config + React skin components (one per codename)
Database:     PostgreSQL (Neon / Supabase)
Auth:         Better Auth
Storage:      R2 / Supabase Storage (avatars, project images)
Payments:     Stripe
Email:        Resend
Hosting:      Vercel
```

### Data model

```
User
  id, email, plan, stripeCustomerId

Profile
  userId, username, skinId (skin.atelier | skin.terminal | ...),
  displayName, bio, avatarUrl, accentColor, professionTag,
  widgetData (JSON — per-skin structured fields)

Link
  profileId, title, url, icon, position, isPinned, thumbnailUrl?

PageEvent (Pro)
  profileId, type (view | click), linkId?, timestamp, referrer
```

### Skin config example

```json
{
  "id": "skin.atelier",
  "codename": "Atelier",
  "slug": "atelier",
  "profession": "designer",
  "tagline": "Your portfolio, one tap away.",
  "layout": "editorial-grid",
  "fonts": { "heading": "Playfair Display", "body": "Inter" },
  "colors": {
    "background": "#fafaf9",
    "foreground": "#1c1917",
    "accent": "{user.accentColor}"
  },
  "defaultSlots": [
    { "label": "Portfolio", "icon": "palette" },
    { "label": "Behance", "icon": "layers" },
    { "label": "Book a call", "icon": "calendar" }
  ],
  "widgets": ["featured-work", "availability", "tool-stack"]
}
```

### Skin component structure

```
components/skins/
  AtelierProfile.tsx
  TerminalProfile.tsx
  EncoreProfile.tsx
  RoundsProfile.tsx
  shared/
    LinkList.tsx
    ProfileHeader.tsx
    WidgetRenderer.tsx
```

---

## 11. Monetization

| Tier | Price | Includes |
|------|-------|----------|
| **Free** | $0 | Any skin, unlimited links, branding badge |
| **Pro** | **$9/mo** | Remove badge, analytics, pin link, custom domain, SEO meta |
| **Pro annual** | **$79/yr** | ~27% discount |

**Why $9 not $5:** Professional audience (doctors, developers) has higher WTP than teen creators; still undercuts Beacons Pro ($10) with clearer value prop.

| Paying users | MRR @ $9 |
|--------------|----------|
| 200 | $1,800 |
| 500 | $4,500 |
| 1,000 | $9,000 |
| 2,000 | $18,000 |

---

## 12. Go-to-Market

### Channel 1: Profession-specific communities

| Skin | Where to post |
|------|---------------|
| Atelier | r/graphic_design, r/UI_Design, Designer News, Dribbble forums |
| Terminal | r/webdev, r/SideProject, HN Show HN, indie hackers |
| Encore | r/WeAreTheMusicMakers, r/trapproduction, musician Facebook groups |
| Rounds | r/medicine (careful — value-first), practice manager communities |

**Post format:** "I built a link-in-bio that doesn't look like Linktree — pick Designer / Developer / Musician / Doctor and get a page that fits."

### Channel 2: Before/after demos

Short video: generic Linktree → switch to Atelier skin. Post on X, LinkedIn, TikTok.

### Channel 3: Concierge onboarding

Offer 10 free setup calls: "Send me your links, I'll build your page in 5 min." Convert to Pro for analytics + domain.

### Channel 4: SEO

Landing pages per skin:
- `/for-designers` → Atelier  
- `/for-developers` → Terminal  
- `/for-musicians` → Encore  
- `/for-doctors` → Rounds  

### Channel 5: Partnerships (later)

- Design tool newsletters (Atelier)  
- Dev tool integrations (Terminal + GitHub)  
- Music distro (Encore + DistroKid-style partners)  

---

## 13. Validation Plan

### Week 1 — Smoke test

- [ ] Landing page with profession picker (4 cards: Atelier, Terminal, Encore, Rounds)
- [ ] Figma mockups: 1 mobile screen per skin
- [ ] Waitlist captures profession + email
- [ ] **Goal:** 80+ signups, 20+ per profession

### Week 2 — Concierge

- [ ] Manually build 2 pages per skin (8 total) from user-submitted links
- [ ] Ask: "Would you pay $9/mo to edit this yourself + analytics?"
- [ ] **Goal:** 4/8 say yes

### Week 3–5 — Build Atelier + Terminal only

- [ ] Ship to waitlist users in those two professions first
- [ ] **Goal:** 30 published profiles, 10 paying

### Week 6–8 — Encore + Rounds + public launch

- [ ] **Goal:** 50 paying ($450 MRR)

---

## 14. Risks & Mitigations

| Risk | Severity | Mitigation |
|------|----------|------------|
| Linktree copies profession templates | Medium | Go deep on widgets + defaults, not just colors |
| Rounds legal / HIPAA concerns | High | Link-out only; disclaimers; no PHI storage; lawyer review |
| "Four skins isn't enough" | Medium | Roadmap visible; Brief, Lens, Studio teased |
| Low free → paid conversion | Medium | Analytics + domain + remove badge as clear upgrades |
| Doctor audience hard to reach | Medium | Start with Atelier + Terminal; Rounds after legal review |
| Skin naming confusion | Low | Codename + "For doctors" always shown together in UI |

---

## 15. 12-Week Roadmap

| Week | Milestone |
|------|-----------|
| 1 | Landing + waitlist + 4 skin mockups |
| 2 | Concierge pages (8 profiles) |
| 3–4 | Auth, skin engine, Atelier + Terminal live |
| 5 | Stripe + Pro tier |
| 6 | Encore skin |
| 7 | Rounds skin + compliance copy |
| 8 | Public launch + Show HN |
| 9 | GitHub widget (Terminal) |
| 10 | Spotify + tour widget (Encore) |
| 11 | Custom domain + analytics |
| 12 | Evaluate: **$1K MRR?** Add Lens or Brief skin |

---

## 16. Success Metrics

| Metric | Month 1 | Month 3 | Month 6 |
|--------|---------|---------|---------|
| Signups | 300 | 1,500 | 4,000 |
| Published profiles | 150 | 600 | 1,500 |
| Paying (Pro) | 25 | 120 | 400 |
| MRR | $225 | $1,080 | $3,600 |
| Skin distribution | Track % per skin | | |
| Median setup time | < 5 min | < 3 min | < 3 min |

**North star:** % of users who publish within 24h of signup (activation)

---

## 17. Brand & Product Naming — Locked

**Product name:** **Cladly**  
**Primary domain:** `cladly.bio`  
**Fallback / redirect:** `clad.bio` (register if available at checkout)

| Layer | Value |
|-------|-------|
| **Master tagline** | Pick your profession. Wear your link. |
| **Descriptor** | Profession-native link-in-bio |
| **URL pattern** | `cladly.bio/{username}` |
| **Pro custom domain** | `links.yourdomain.com` (CNAME to Cladly) |

**Name rationale:** *Clad* = dressed in a skin. Users don't pick a template — they pick a profession and get **clad** in a skin built for that role. Short, ownable, distinct from skin codenames.

**Skin codenames stay independent of product name** — e.g. `cladly.bio/alex` on the **Atelier** skin.

Full brand system (colors, typography, voice, UI): **`docs/cladly-brand.md`**

---

## 18. Decision Framework

### Build if:
- You care about **design quality** per profession  
- You can ship **2 polished skins** in 4 weeks  
- You'll validate **per-profession** (not one generic launch)  

### Don't build if:
- You want zero competition (Linktree exists)  
- You won't touch **Rounds legal** carefully  
- You'd rather do retro/nostalgia (different product)  

---

## 19. Next Steps

1. ~~Lock product name + domain~~ → **Cladly** / `cladly.bio`  
2. Register `cladly.bio` + `clad.bio`  
3. Figma: Atelier + Terminal mobile screens (per `cladly-brand.md`)  
4. Landing page with 4-skin profession picker  
5. Validate Terminal + Atelier first (your strongest build + distribution fit)  
6. Legal consult before Rounds marketing  

---

## 20. Appendix — Skin Naming Quick Reference

```
┌─────────────┬──────────┬───────────────┬────────────────────────────────────┐
│ Codename    │ Slug     │ Profession    │ Tagline                            │
├─────────────┼──────────┼───────────────┼────────────────────────────────────┤
│ Atelier     │ atelier  │ Designer      │ Your portfolio, one tap away.    │
│ Terminal    │ terminal │ Developer     │ Ship links like you ship code.     │
│ Encore      │ encore   │ Musician      │ One link for every stage.          │
│ Rounds      │ rounds   │ Doctor        │ Trust-first. Booking-ready.        │
├─────────────┼──────────┼───────────────┼────────────────────────────────────┤
│ Brief       │ brief    │ Lawyer        │ (v2) Clear counsel. One link.      │
│ Ledger      │ ledger   │ Accountant    │ (v2) Your practice, organized.     │
│ Lens        │ lens     │ Photographer  │ (v2) Your work, full screen.       │
│ Studio      │ studio   │ Coach         │ (v2) Train. Book. Grow.            │
└─────────────┴──────────┴───────────────┴────────────────────────────────────┘
```

---

*Living doc. Pivot from retro → profession-native skins, June 2026.*
