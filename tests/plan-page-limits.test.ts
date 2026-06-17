import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  maxPublishedPagesForTier,
  maxTotalPagesForTier,
} from "@/lib/billing/plans";

describe("page limits by tier", () => {
  it("allows one total page on Launch and Pro", () => {
    assert.equal(maxTotalPagesForTier("free"), 1);
    assert.equal(maxTotalPagesForTier("pro"), 1);
    assert.equal(maxPublishedPagesForTier("free"), 1);
    assert.equal(maxPublishedPagesForTier("pro"), 1);
  });

  it("allows five total pages on Studio", () => {
    assert.equal(maxTotalPagesForTier("business"), 5);
    assert.equal(maxPublishedPagesForTier("business"), 5);
  });
});
