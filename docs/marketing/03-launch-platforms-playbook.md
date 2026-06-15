# Cladly — Launch Platforms Playbook

Where to list Cladly beyond Product Hunt, what to write for each, and when to post.

**Home:** https://www.cladly.bio/

---

## Priority matrix

| Tier | Platform | Best for | When |
|------|----------|----------|------|
| **S** | Product Hunt | Mass launch, press, social proof | Week 3 |
| **S** | X (Twitter) | Build in public, dev/design community | Ongoing |
| **S** | LinkedIn | Professionals, freelancers, B2B credibility | Ongoing |
| **A** | Indie Hackers | SaaS founders, honest feedback | PH + 2 days |
| **A** | Hacker News (Show HN) | Developers, technical audience | PH + 3–5 days |
| **A** | Instagram | Visual before/after, designers/creators | Ongoing |
| **A** | TikTok | Short demos, musicians/creators | Ongoing |
| **B** | BetaList | Early adopters pre/post launch | 1–2 weeks before PH |
| **B** | Reddit | Niche communities (careful) | After soft launch |
| **B** | Dev.to / Hashnode | Long-form dev audience | Week 4+ |
| **B** | AlternativeTo | SEO + “Linktree alternative” | Anytime |
| **C** | SaaSHub, Slant, G2 | Directory backlinks | Month 2 |
| **C** | Pinterest | Design inspiration traffic | Month 2+ |
| **C** | YouTube | SEO tutorials “how to set up link in bio” | Month 2+ |

**Rule:** One **hero launch** per week. Stack directories in month 2 when core messaging is tested.

---

## Platform-by-platform guide

### 1. Product Hunt
**Full kit:** `02-product-hunt-launch-kit.md`

---

### 2. Indie Hackers

**URL:** https://www.indiehackers.com/post/new

**Post title options:**
- `Launching Cladly — link-in-bio that picks your profession first`
- `I got tired of generic Linktree pages, so I built profession-native skins`

**Post body template:**

```
Hey IH 👋

I just launched Cladly — a link-in-bio where you pick your profession (designer, developer, musician, doctor, etc.) and get a full page experience built for that craft.

The insight: every competitor gives you the same list and lets you change colors. A developer and a doctor shouldn't share the same layout.

Each "Skin" rebuilds layout, typography, and starter links for that job:
• Terminal (devs) — dark, monospace
• Atelier (designers) — editorial, portfolio-first
• Encore (musicians) — cover art + listen CTAs
• Rounds (doctors) — trust-first, booking-ready

Free tier: cladly.bio/yourname, unlimited links, 5 skins, basic analytics.

Tech stack: Next.js, Prisma, Postgres, Stripe, Better Auth.

Metrics so far: [X signups, Y published pages — fill in honestly]

Would love feedback on:
1. Which profession should we skin next?
2. Is "profession-first" a hook you feel?

https://www.cladly.bio/
```

**Engagement:** Reply to every comment same day. IH rewards genuine discussion.

---

### 3. Hacker News — Show HN

**URL:** https://news.ycombinator.com/submit

**Title format (exactly):**
```
Show HN: Cladly – Link-in-bio with profession-specific page layouts (not themes)
```

**First comment (post immediately as submitter):**

```
Hi HN — I built Cladly because link-in-bio tools treat a kernel hacker and a wedding photographer identically.

Instead of themes (color swap), we ship Skins: different layout systems per profession. Terminal uses monospace link stacks; Atelier uses editorial thumbnail grids.

Stack: Next.js 16, React, Prisma, Postgres. Analytics are first-party (no pixel). Free tier, no card.

Live: https://www.cladly.bio/
Example pages: [link Terminal demo], [link Atelier demo]

Happy to discuss technical choices or why we didn't just use another CMS.
```

**Tips:**
- Post Tuesday–Thursday, 8–10 AM ET
- Don't ask for upvotes
- Be technical and humble in replies
- HN hates marketing speak — be direct

---

### 4. BetaList

**URL:** https://betalist.com/submit

**One-liner:**
```
Profession-native link-in-bio — pick your craft, publish in 3 minutes
```

**Description:**
```
Cladly replaces generic link lists with profession-built page experiences. Choose designer, developer, musician, or doctor and get layout, typography, and starter links tuned to that role. Free at cladly.bio.
```

**Best timing:** 1–2 weeks before Product Hunt to collect waitlist emails.

---

### 5. AlternativeTo

**URL:** https://alternativeto.net/

**List as alternative to:** Linktree, Beacons, Lnk.bio, Koji, Bio.link

**Short description:**
```
Cladly is a link-in-bio platform with profession-specific Skins — full layouts for designers, developers, musicians, and more — instead of one generic template for everyone.
```

**Long description:**
```
Pick your profession first. Get a page that fits your job: Terminal for developers, Atelier for designers, Encore for musicians, Rounds for doctors. Unlimited links, built-in analytics, mobile-first. Free plan available. Pro from $9/mo removes branding and unlocks all skins plus advanced analytics.
```

---

### 6. Reddit (selective)

Read each subreddit's rules. **Never** spam. Lead with story or ask for feedback.

| Subreddit | Angle | Title idea |
|-----------|-------|------------|
| r/SideProject | Build story | `I built a link-in-bio that asks your profession before your favorite color` |
| r/webdev | Technical | `Showcase: profession-specific link pages with Next.js + Prisma` |
| r/design | Visual | `Alternative to generic link-in-bio — pages designed per profession` |
| r/Entrepreneur | Business | `Launching a Linktree alternative focused on professionals, not influencers` |
| r/WeAreTheMusicMakers | Niche | `Made a bio link skin specifically for musicians (cover art, listen buttons)` |
| r/freelance | Utility | `Free tool: one link for portfolio + booking + socials that doesn't look like a template` |

**Body pattern:**
```
I kept seeing freelancers send people to the same generic link list as everyone else.

Built Cladly — you pick your profession and get a page layout built for that job. Not a theme — different structure and typography.

Free: cladly.bio

Would genuinely love feedback from [this community]. What would make this useful for you?
```

---

### 7. Dev.to

**Title:**
```
Building profession-native link pages — why themes aren't enough
```

**Article outline:**
1. Problem with one-size-fits-all bio links
2. Skin vs theme (with screenshots)
3. Architecture peek (Next.js, analytics)
4. Link to try free

Tag: `#webdev` `#saas` `#showdev`

---

### 8. LinkedIn (company + personal)

**Launch post (personal profile performs better):**

```
I shipped something I've wanted for years.

Every link-in-bio tool gives you the same page and lets you change the color.

But a developer's first impression shouldn't look like a musician's — or a doctor's.

Cladly asks what you do first. Then gives you a page built for that profession:
→ Terminal for devs
→ Atelier for designers  
→ Encore for musicians
→ Rounds for doctors

Live in under 3 minutes. Free at cladly.bio

If you still use a generic link list, I'd love your honest take.

[screenshot or 30s video]
```

---

### 9. Instagram

**Bio:**
```
Pick your profession. Wear your link. ↓
Free link-in-bio built for your craft
```

**Link:** cladly.bio/signup or Linktree-style bridge to signup

**Content types:**
- Carousel: “5 signs your bio link is too generic”
- Reel: 15s skin switch (Terminal → Atelier → Encore)
- Story: poll “Designer or Developer?” → link to matching demo

---

### 10. TikTok

**Hook scripts (first 2 seconds matter):**

1. *“POV: your bio link finally matches your profession”* — screen record skin pick
2. *“Linktree vs Cladly — same links, different energy”* — split screen
3. *“I built a link page in 2 minutes”* — sped-up signup
4. *“Designers, stop using the same bio template as everyone else”*

Hashtags: `#linkinbio #designertok #devtok #musiciansoftiktok #buildinpublic #saas`

---

### 11. SaaS directories (month 2 batch)

Submit same core copy to:
- SaaSHub.com
- Slant.co
- StackShare
- Capterra / G2 (when you have reviews)
- There's An AI For That (if emphasizing AI skin/SEO features)

**Universal directory blurb:**

```
Cladly is a profession-native link-in-bio platform. Instead of generic templates, users pick a profession and receive a full page Skin — layout, typography, and starter links tuned to that craft. Includes built-in analytics, unlimited links, and free publishing at cladly.bio/yourname. Plans from $0–$24/mo.
```

---

### 12. Email / newsletter features

Pitch to:
- TLDR Design, TLDR Dev (if newsworthy angle)
- Indie Hackers newsletter
- Creator economy newsletters (The Publish Press, etc.)
- Design newsletters (Sidebar, Dense Discovery)

**Pitch subject:**
```
Story idea: link-in-bio that rebuilds the page per profession (not themes)
```

**Pitch body (short):**
```
Cladly launched at cladly.bio — link-in-bio where you pick designer/dev/musician/doctor first and get a purpose-built page (Terminal, Atelier, Encore, Rounds).

Free, live in 3 min. Good fit for readers tired of generic Linktree pages.

Demo: [link]
Founder available for quote.
```

---

## Universal copy blocks (reuse everywhere)

### One-liner
```
Pick your profession. Wear your link.
```

### Elevator pitch (50 words)
```
Cladly is a link-in-bio platform where you pick your profession first and get a page built for that craft — not a generic list with a new background color. Publish free at cladly.bio/yourname in under 3 minutes.
```

### Medium pitch (100 words)
```
Most link-in-bio tools give everyone the same layout. Cladly gives you a Skin: a full experience designed for your job — Terminal for developers, Atelier for designers, Encore for musicians, Rounds for doctors, and more. Add unlimited links, publish at cladly.bio/yourname, and track views and clicks without extra setup. Free to start; Pro unlocks all skins, advanced analytics, and email collection.
```

### CTA lines
- `Create your page — free → cladly.bio/signup`
- `Live in under 3 minutes. No credit card.`
- `Same one link. A page that fits your job.`

---

## Launch calendar (recommended sequence)

| Week | Platform | Action |
|------|----------|--------|
| 1 | X + LinkedIn | Soft announce + demo video |
| 2 | BetaList + Reddit r/SideProject | Feedback post |
| 3 | **Product Hunt** | Hero launch |
| 4 | Indie Hackers + Show HN | Technical / founder story |
| 5 | Dev.to article + AlternativeTo | SEO + dev audience |
| 6 | Instagram/TikTok push | Visual before/after campaign |
| 7 | Directory batch | SaaSHub, Slant, etc. |
| 8 | Newsletter pitches | Design + indie dev outlets |

---

## Tracking

Add UTM parameters to every platform:

```
https://www.cladly.bio/signup?utm_source=indiehackers&utm_medium=post&utm_campaign=launch
https://www.cladly.bio/signup?utm_source=hackernews&utm_medium=showhn&utm_campaign=launch
https://www.cladly.bio/signup?utm_source=reddit&utm_medium=sideproject&utm_campaign=launch
```

Review weekly in analytics: which sources produce **published pages**, not just signups.

---

*Companion docs: `01-get-started-growth-playbook.md` · `02-product-hunt-launch-kit.md` · `04-social-media-week-plan.md`*
