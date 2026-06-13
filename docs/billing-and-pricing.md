# Cladly Billing & Pricing

Canonical reference for plan tiers, feature gates, Stripe integration, and rollout.

## Overview

| Plan | Price | Target user |
|------|-------|-------------|
| **Free** | $0 forever | Launch a professional link-in-bio |
| **Pro** | $6/mo | Creators growing audience + brand control |
| **Business** | $18/mo | Teams, agencies, multi-page operators |

Annual pricing may be added later. During beta, set `BILLING_ENABLED=false` — all features remain unlocked.

**Code source of truth:** [`lib/billing/plans.ts`](../lib/billing/plans.ts)

---

## Plan comparison (at a glance)

| Limit / feature | Free | Pro | Business |
|-----------------|------|-----|----------|
| Pages | 1 | 1 | 5 |
| Built-in skins | 5 starter | All 15 | All 15 |
| Custom skin presets | — | 1 | Unlimited |
| Skin accent editing | — | Yes | Yes |
| AI (skin, SEO, enhance) | — | Yes | Yes |
| Manual SEO panel | — | Yes | Yes |
| Hide Cladly badge | — | Yes | Yes |
| Newsletter + contact blocks | — | Yes | Yes |
| Audience dashboard + CSV | — | Yes | Yes |
| Analytics range | 7 days | 7 / 30 / 90 days | 7 / 30 / 90 days |
| Advanced analytics (referrers, peak hours) | — | Yes | Yes |
| Monthly page views | 10,000 | 100,000 | Unlimited |
| Custom domain | — | — | Coming soon |
| Team members | — | — | Coming soon |
| Public API | — | — | Coming soon |

---

## Full feature matrix

### Account & pages

| Feature | Free | Pro | Business | Enforce |
|---------|------|-----|----------|---------|
| Sign up / auth | Yes | Yes | Yes | — |
| Onboarding + 1 profile | Yes | Yes | Yes | — |
| Additional pages | — | — | Up to 5 | API + UI |
| Publish / unpublish | Yes | Yes | Yes | — |
| Edit name, bio, username, profession | Yes | Yes | Yes | — |
| Public page `/{username}` | Yes | Yes | Yes | — |
| Dynamic OG image | Yes | Yes | Yes | — |

### Blocks

| Feature | Free | Pro | Business | Enforce |
|---------|------|-----|----------|---------|
| Standard blocks (links, media, FAQ, etc.) | Yes | Yes | Yes | — |
| Newsletter block | — | Yes | Yes | Block picker + `/api/subscribe` |
| Contact form block | — | Yes | Yes | Block picker + `/api/contact` |
| Block limit (40/page) | Yes | Yes | Yes | Existing |

Free users who downgrade keep existing newsletter/contact blocks but cannot add new ones; public submissions are rejected.

### Skins

| Feature | Free | Pro | Business | Enforce |
|---------|------|-----|----------|---------|
| Starter skins (Base, Terminal, Atelier, Encore, Rounds) | Yes | Yes | Yes | Skin picker |
| All built-in skins | — | Yes | Yes | Skin picker |
| Color / font / layout / background editing | — | Yes | Yes | Customizer + API |
| AI skin generation | — | Yes | Yes | UI + API |
| Custom presets | — | 1 | Unlimited | Customize API |

### AI

| Feature | Free | Pro | Business | Rate limit |
|---------|------|-----|----------|------------|
| AI skin generation | — | Yes | Yes | 20/hr |
| AI SEO generation | — | Yes | Yes | 10/hr |
| AI page enhance | — | Yes | Yes | 10/hr |

### SEO

| Feature | Free | Pro | Business | Enforce |
|---------|------|-----|----------|---------|
| Auto metadata (name + bio) | Yes | Yes | Yes | Public page |
| Manual SEO panel | — | Yes | Yes | Profile PATCH |
| AI SEO | — | Yes | Yes | API + modal |

### Analytics (Insight)

| Feature | Free | Pro | Business | Enforce |
|---------|------|-----|----------|---------|
| Core metrics | 7-day | 7/30/90-day | 7/30/90-day | API |
| Peak hours, referrers | — | Yes | Yes | API + UI |
| Top links | Yes | Yes | Yes | — |

### Audience

| Feature | Free | Pro | Business | Enforce |
|---------|------|-----|----------|---------|
| Dashboard | — | Yes | Yes | Nav + API |
| CSV export | — | Yes | Yes | API |

### Branding & usage

| Feature | Free | Pro | Business | Enforce |
|---------|------|-----|----------|---------|
| Cladly badge | Shown | Can hide | Can hide | `hideBranding` PATCH |
| Monthly views | 10k | 100k | Unlimited | View tracker |

---

## Stripe integration

### Products & prices

Map each env var to a Stripe **Price ID** (`price_...`), not the dollar amount. One product with two prices is fine (e.g. “Pro” product with $6 and $18/month prices):

1. $6/month price ID → `STRIPE_PRICE_PRO_MONTHLY`
2. $18/month price ID → `STRIPE_PRICE_BUSINESS_MONTHLY`

Copy IDs from Dashboard → Products → price row → ⋯ → Copy price ID.

### Plan changes (Pro ↔ Business)

`POST /api/billing/upgrade` with `{ plan: "pro" | "business" }` updates the active subscription in Stripe (prorated). Used when the user already has a paid plan — no Checkout, no Customer Portal required.

The Customer Portal (`POST /api/billing/portal`) is for **payment method, invoices, and cancel**. To show plan switching in the portal too, enable **Settings → Billing → Customer portal → Subscriptions → Switch plan** and add both prices.

### Free trial (optional)

Set `STRIPE_TRIAL_DAYS=7` in `.env`. New Checkout subscriptions get `trial_period_days` on the Stripe subscription. Trials apply only to first-time Checkout signups, not upgrades.

### Checkout flow

1. User clicks **Get Pro** / **Get Business** on `/dashboard/billing`
2. `POST /api/billing/checkout` with `{ plan: "pro" | "business" }`
3. Server creates Stripe Checkout Session (`mode: subscription`, dynamic payment methods — do not pass `payment_method_types`)
4. User completes payment on Stripe
5. Webhooks sync subscription state; `invoice.paid` is the primary renewal signal
6. User returns to `/dashboard/billing?checkout=success&session_id={CHECKOUT_SESSION_ID}`

If the user already has an active subscription, checkout returns `409` — use `/api/billing/upgrade` instead.

### Customer portal

`POST /api/billing/portal` opens Stripe Customer Portal for cancel, update card, and invoices.

### Webhooks (`POST /api/webhooks/stripe`)

Handle:

- `checkout.session.completed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.paid`
- `invoice.payment_succeeded`
- `invoice.payment_failed`

Verify signature with `STRIPE_WEBHOOK_SECRET`. Use raw body (no JSON parser). Pin API version via Stripe Node SDK (`2026-05-27.dahlia`).

### Environment variables

```env
STRIPE_SECRET_KEY=          # Prefer restricted key (rk_...) in production
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_PRICE_PRO_MONTHLY=
STRIPE_PRICE_BUSINESS_MONTHLY=
STRIPE_TRIAL_DAYS=          # optional, e.g. 7
BILLING_ENABLED=false
```

### Local development

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Use Stripe test cards (e.g. `4242 4242 4242 4242`).

---

## Enforcement architecture

### Plan resolution

1. If `BILLING_ENABLED=false` → treat as **business** (all features unlocked)
2. Else: active/trialing `Subscription` plan wins
3. Else: `User.plan` (default `free`)

### API pattern

```typescript
const denied = await requireFeature(userId, "aiSkin");
if (denied) return denied; // 403 { code: "upgrade_required", feature, minimumTier }
```

### Downgrade behavior

- **Skins:** user may keep wearing a Pro skin; editing accents is blocked until upgrade
- **hideBranding:** rejected on PATCH if tier insufficient; existing value may remain until user toggles
- **Custom presets:** excess presets become read-only on Business → Pro downgrade

---

## Rollout phases

| Phase | Scope |
|-------|--------|
| 0 | This doc + `lib/billing/plans.ts` + aligned marketing copy |
| 1 | DB schema, `getUserPlanTier`, access layer, `usePlan` hook |
| 2 | Stripe checkout/portal/webhooks, billing UI, server + client gates |
| 3 | Multi-page UI, preset limits, view quotas, Business placeholders |
| 4 | Invoice history, annual billing, E2E tests |

---

## Testing checklist

- [ ] Free user blocked from AI, SEO save, hide branding, newsletter block, 30-day analytics
- [ ] Pro checkout unlocks features after webhook
- [ ] Cancel at period end retains access until period end
- [ ] Downgrade: Pro skin worn but customize locked
- [ ] Webhook idempotency
- [ ] `BILLING_ENABLED=false` bypasses all gates
