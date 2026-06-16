/**
 * AI credit math unit tests.
 *
 * Manual verification checklist:
 * - New free account → generate SEO → badge shows 4 credits immediately
 * - Exhaust 5 credits → 6th request blocked before OpenAI call
 * - Parallel double-click → only one succeeds
 * - Upgrade free→pro with 3 used → remaining = 72 (not 75)
 * - Admin AI Usage page shows request row with tokens + cost after generation
 */

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  canAffordCredits,
  computeAllowance,
  computeRemaining,
  remainingAfterPlanChange,
} from "@/lib/billing/ai-credit-math";
import { estimateModelCostUsd } from "@/lib/ai/model-pricing";

describe("computeAllowance", () => {
  it("adds monthly tier allowance and rollover", () => {
    assert.equal(computeAllowance("free", 0), 5);
    assert.equal(computeAllowance("pro", 0), 75);
    assert.equal(computeAllowance("business", 10), 310);
  });
});

describe("computeRemaining", () => {
  it("never returns negative remaining", () => {
    assert.equal(computeRemaining(5, 3), 2);
    assert.equal(computeRemaining(5, 8), 0);
  });
});

describe("canAffordCredits", () => {
  it("blocks when cost exceeds remaining", () => {
    assert.equal(canAffordCredits(5, 4, 1), true);
    assert.equal(canAffordCredits(5, 4, 2), false);
    assert.equal(canAffordCredits(75, 3, 72), true);
    assert.equal(canAffordCredits(75, 3, 73), false);
  });
});

describe("remainingAfterPlanChange", () => {
  it("does not reset usage on upgrade", () => {
    assert.equal(remainingAfterPlanChange("pro", 3, 0), 72);
    assert.equal(remainingAfterPlanChange("business", 3, 0), 297);
  });

  it("caps at zero on downgrade when usage exceeds new allowance", () => {
    assert.equal(remainingAfterPlanChange("free", 10, 0), 0);
    assert.equal(remainingAfterPlanChange("pro", 80, 0), 0);
  });

  it("includes rollover in new allowance", () => {
    assert.equal(remainingAfterPlanChange("business", 50, 20), 270);
  });
});

describe("estimateModelCostUsd", () => {
  it("computes gpt-5.4-mini cost from token usage", () => {
    const cost = estimateModelCostUsd("gpt-5.4-mini", {
      inputTokens: 1_000_000,
      outputTokens: 1_000_000,
      cachedInputTokens: 0,
    });
    assert.equal(cost, 5.25);
  });

  it("applies cached input rate when provided", () => {
    const cost = estimateModelCostUsd("gpt-5.4-mini", {
      inputTokens: 1_000_000,
      outputTokens: 0,
      cachedInputTokens: 1_000_000,
    });
    assert.equal(cost, 0.075);
  });

  it("returns zero for unknown models", () => {
    assert.equal(
      estimateModelCostUsd("unknown-model", { inputTokens: 1000, outputTokens: 1000 }),
      0,
    );
  });
});
