import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isCreditPackPriceId } from "@/lib/billing/credit-pack";

describe("isCreditPackPriceId", () => {
  it("matches configured credit pack price id", () => {
    const original = process.env.PADDLE_PRICE_CREDIT_PACK;
    process.env.PADDLE_PRICE_CREDIT_PACK = "pri_test_credit_pack";

    try {
      assert.equal(isCreditPackPriceId("pri_test_credit_pack"), true);
      assert.equal(isCreditPackPriceId("pri_other"), false);
    } finally {
      if (original === undefined) {
        delete process.env.PADDLE_PRICE_CREDIT_PACK;
      } else {
        process.env.PADDLE_PRICE_CREDIT_PACK = original;
      }
    }
  });
});
