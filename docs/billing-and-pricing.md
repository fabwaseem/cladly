# Cladly Billing & Pricing

Canonical reference for plan tiers, feature gates, Cladly credits, Paddle integration, and enforcement.

**Code source of truth:** [`lib/billing/plans.ts`](../lib/billing/plans.ts)

---

## Overview

| Internal ID | Marketing name | Price (monthly) | Price (yearly) | Target user |
|-------------|----------------|-----------------|----------------|-------------|
| `free` | **Launch** | $0 | — | Try the platform |
| `pro` | **Pro** | $7/mo | $67/yr | Creators growing audience |
| `business` | **Studio** | $19/mo | $182/yr | Agencies, multi-brand |

During beta, set `BILLING_ENABLED=false` — all **feature gates** unlock (treated as Studio), but **Cladly credits stay on Launch limits (10)**.

---

## Plan comparison

| Limit / feature | Launch | Pro | Studio |
|-----------------|--------|-----|--------|
| Pages | 1 | 1 | 5 |
| Built-in skins | 5 starter | All 15+ | All 15+ |
| Custom skin presets | — | 1 | Unlimited |
| Skin accent editing | — | Yes | Yes |
| Cladly credits (lifetime) | **10** | **50** (monthly) · **100** (yearly) | **200** (monthly) · **400** (yearly) |
| AI skin generation | — | Yes | Yes (priority) |
| SEO settings | Yes | Yes | Yes |
| Hide Cladly badge | — | Yes | Yes |
| Newsletter + contact blocks | — | Yes | Yes |
| Audience dashboard + CSV | — | Yes | Yes |
| Analytics history | 7 days | 90 days | All time |
| Advanced analytics | — | Yes | Yes |
| Public API | — | — | Yes |

---

## Cladly credits (lifetime bank)

Credits are **not monthly**. Each tier includes a lifetime Cladly credit bank. Purchased top-ups add to the bank permanently.

### Credit costs

| Action | Credits |
|--------|---------|
| AI page enhance | 3 |
| AI SEO generation | 1 |
| AI skin generation | 2 (Pro+ only) |

### Rules

- Credits never reset on billing cycle.
- Failed generations do **not** consume credits (reserve → refund on error).
- Plan upgrades increase the tier allowance; **usage is preserved**.
- **Burst limit:** 10 AI calls/hour per user (abuse prevention).
- `enhance/apply` does not consume credits (no AI call).

### Credit top-ups

- Env: `PADDLE_PRICE_CREDIT_PACK=pri_...` (one-time Paddle price)
- Pack sizing: `CREDIT_PRICE` (USD per credit) × `CREDIT_PACK_QUANTITY` (default **10**) → display total (default **$2.99**)
- Checkout: `POST /api/billing/buy-credits`
- Webhook: `transaction.completed` without subscription → adds purchased credits

### Persistence

- `AiCreditBalance` — `creditsUsed`, `purchasedCredits`
- `AiCreditEvent` — audit log (`charge`, `refund`, `top_up`)
- Logic: [`lib/billing/ai-credits.ts`](../lib/billing/ai-credits.ts)

---

## Paddle integration

### Environment variables

```env
BILLING_ENABLED=true
PADDLE_API_KEY=
PADDLE_WEBHOOK_SECRET=
NEXT_PUBLIC_PADDLE_CLIENT_TOKEN=
PADDLE_ENVIRONMENT=sandbox
NEXT_PUBLIC_PADDLE_ENVIRONMENT=sandbox
PADDLE_PRICE_PRO_MONTHLY=pri_...
PADDLE_PRICE_PRO_YEARLY=pri_...
PADDLE_PRICE_BUSINESS_MONTHLY=pri_...
PADDLE_PRICE_BUSINESS_YEARLY=pri_...
PADDLE_PRICE_CREDIT_PACK=pri_...
CREDIT_PRICE=0.299
CREDIT_PACK_QUANTITY=10
```

Internal plan ID `business` maps to marketing name **Studio**.

### Checkout

- Subscription: `POST /api/billing/checkout` with `{ plan: "pro" | "business", interval?: "monthly" | "yearly" }`
- Credit pack: `POST /api/billing/buy-credits`

### Webhooks

Handled in [`lib/billing/webhook-handlers.ts`](../lib/billing/webhook-handlers.ts):

- `subscription.*` — sync subscription state
- `transaction.completed` — subscription renewals sync; one-time credit pack purchases add credits

---

## Feature enforcement

Server: `requireFeature`, `validateProfileUpdateForTier`, `validateBlockCreateForTier`, `reserveAiCredits`

Client: `usePlan()`, `usePlanGate()` — `canUse()`, `canAffordAi()`, upgrade/credits modals
