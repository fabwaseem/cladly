/**
 * AI credit math unit tests.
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
  it("adds tier Cladly credits and purchased top-ups", () => {
    assert.equal(computeAllowance("free", 0), 10);
    assert.equal(computeAllowance("pro", 0), 50);
    assert.equal(computeAllowance("business", 10), 210);
  });

  it("uses higher yearly tier allowances for Pro and Studio", () => {
    assert.equal(computeAllowance("pro", 0, "yearly"), 100);
    assert.equal(computeAllowance("business", 0, "yearly"), 400);
    assert.equal(computeAllowance("free", 0, "yearly"), 10);
  });
});

describe("computeRemaining", () => {
  it("never returns negative remaining", () => {
    assert.equal(computeRemaining(10, 3), 7);
    assert.equal(computeRemaining(10, 12), 0);
  });
});

describe("canAffordCredits", () => {
  it("blocks when cost exceeds remaining", () => {
    assert.equal(canAffordCredits(10, 4, 1), true);
    assert.equal(canAffordCredits(10, 9, 2), false);
    assert.equal(canAffordCredits(50, 3, 47), true);
    assert.equal(canAffordCredits(50, 3, 48), false);
  });
});

describe("remainingAfterPlanChange", () => {
  it("does not reset usage on upgrade", () => {
    assert.equal(remainingAfterPlanChange("pro", 3, 0), 47);
    assert.equal(remainingAfterPlanChange("business", 3, 0), 197);
  });

  it("caps at zero on downgrade when usage exceeds new allowance", () => {
    assert.equal(remainingAfterPlanChange("free", 15, 0), 0);
    assert.equal(remainingAfterPlanChange("pro", 60, 0), 0);
  });

  it("includes purchased credits in new allowance", () => {
    assert.equal(remainingAfterPlanChange("business", 50, 20), 170);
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
