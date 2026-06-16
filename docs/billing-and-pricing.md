# Cladly Billing & Pricing

Canonical reference for plan tiers, feature gates, AI credits, Stripe integration, and enforcement.

**Code source of truth:** [`lib/billing/plans.ts`](../lib/billing/plans.ts)

---

## Overview

| Internal ID | Marketing name | Price (monthly) | Price (yearly) | Target user |
|-------------|----------------|-----------------|----------------|-------------|
| `free` | **Launch** | $0 | — | First page + AI taste |
| `pro` | **Pro** | $9/mo | $86/yr | Creators growing audience |
| `business` | **Studio** | $24/mo | $230/yr | Agencies, multi-brand |

During beta, set `BILLING_ENABLED=false` — all **feature gates** unlock (treated as Studio), but **AI credits stay on Launch limits (5/month)**. Credit tracking, reservation, and monthly resets still run.

---

## Plan comparison

| Limit / feature | Launch | Pro | Studio |
|-----------------|--------|-----|--------|
| Pages | 1 | 1 | 5 |
| Built-in skins | 5 starter | All 15+ | All 15+ |
| Custom skin presets | — | 1 | Unlimited |
| Skin accent editing | — | Yes | Yes |
| AI credits / month | **5** | **75** | **300** (+50 rollover max) |
| Manual SEO panel | Auto only | Full | Full |
| Hide Cladly badge | — | Yes | Yes |
| Newsletter + contact blocks | — | Yes | Yes |
| Audience dashboard + CSV | — | Yes | Yes |
| Analytics history | 7 days | 90 days | All time |
| Advanced analytics | — | Yes | Yes |
| Page views | Unlimited | Unlimited | Unlimited |
| Custom domain | — | — | Coming soon |
| Team members | — | — | Coming soon |
| Public API | — | — | Coming soon |

---

## AI credits

Unified monthly pool (not per-feature hourly caps).

### Credit costs

| Action | Credits |
|--------|---------|
| AI skin generation | 2 |
| AI SEO generation | 1 |
| AI page enhance | 3 |

### Rules

- Credits reset on **billing cycle** (paid) or **calendar month** (Launch).
- Failed generations do **not** consume credits.
- No rollover on Launch/Pro; Studio gets up to **50 credit rollover**.
- **Burst limit:** 10 AI calls/hour per user (all routes, per server instance).
- `enhance/apply` does not consume credits (no AI call).

### Persistence

- `AiCreditBalance` — per-user period, used count, rollover
- `AiCreditEvent` — optional audit log
- Logic: [`lib/billing/ai-credits.ts`](../lib/billing/ai-credits.ts)

---

## Stripe integration

### Products (Cladly Sandbox)

| Product | Lookup keys |
|---------|-------------|
| Cladly Pro | `cladly_pro_monthly`, `cladly_pro_yearly` |
| Cladly Studio | `cladly_studio_monthly`, `cladly_studio_yearly` |

### Environment variables

```env
BILLING_ENABLED=true
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_PRICE_PRO_MONTHLY=price_...
STRIPE_PRICE_PRO_YEARLY=price_...
STRIPE_PRICE_BUSINESS_MONTHLY=price_...
STRIPE_PRICE_BUSINESS_YEARLY=price_...
STRIPE_TRIAL_DAYS=7
```

Internal plan ID `business` maps to marketing name **Studio**. Env vars keep `BUSINESS` suffix.

### Checkout

`POST /api/billing/checkout` with `{ plan: "pro" | "business", interval?: "monthly" | "yearly" }`

### Webhooks

`POST /api/webhooks/stripe` — on `invoice.paid`, sync subscription and reset AI credits for new billing period.

---

## Enforcement architecture

### Plan resolution

1. If `BILLING_ENABLED=false` → treat as **business** for feature gates; AI credits use **free** tier (5/month)
2. Else: active/trialing/past_due `Subscription` wins
3. Else: `User.plan` (default `free`)

### API pattern

```typescript
const denied = await requireFeature(userId, "manualSeo");
if (denied) return upgradeRequiredResponse(denied);

const creditsDenied = await requireAiCredits(userId, AI_CREDIT_COSTS.aiSkin);
if (creditsDenied) return creditsExhaustedResponse(creditsDenied);
```

### Gated routes

| Route | Gate |
|-------|------|
| `/api/skins/ai-generate` | AI credits (2) + burst |
| `/api/profile/seo-generate` | AI credits (1) + burst |
| `/api/profile/enhance` | AI credits (3) + burst |
| `/api/profile/enhance/apply` | `aiEnhance` feature only |
| `/api/skins/customize` | tier + customization validation |
| `/api/analytics` | analytics window + advanced |
| `/api/audience/*` | Pro+ |

---

## Downgrade behavior

| Scenario | Behavior |
|----------|----------|
| Launch → Pro | Immediate unlock; credits reset to 75 |
| Pro → Studio | Prorated upgrade; credits bump to 300 |
| Studio → Pro | At period end; excess presets read-only |
| Pro → Launch | At period end; Pro skin wearable but not editable |
| Newsletter blocks on downgrade | Visible; submissions rejected until upgrade |

---

## Testing checklist

- [ ] Launch user: 5 credits, skin gen costs 2, exhausted → 429 `credits_exhausted`
- [ ] Failed AI generation does not deduct credits
- [ ] Pro checkout ($9/mo or $86/yr) unlocks features via webhook
- [ ] Upgrade Pro → Studio prorates; credits bump to 300
- [ ] Views always tracked (no view caps)
- [ ] Studio Insight shows All time
- [ ] `BILLING_ENABLED=false` unlocks feature gates; AI credits remain at Launch (5/mo)
