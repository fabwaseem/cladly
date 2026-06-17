import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  creditPackPriceDisplay,
  creditPackQuantity,
  creditPackTotalPriceUsd,
  creditPackUnitPriceUsd,
  getCreditPackConfig,
} from "@/lib/billing/credit-pack-config";

describe("credit pack env config", () => {
  const originalPrice = process.env.CREDIT_PRICE;
  const originalQuantity = process.env.CREDIT_PACK_QUANTITY;

  function restoreEnv() {
    if (originalPrice === undefined) {
      delete process.env.CREDIT_PRICE;
    } else {
      process.env.CREDIT_PRICE = originalPrice;
    }
    if (originalQuantity === undefined) {
      delete process.env.CREDIT_PACK_QUANTITY;
    } else {
      process.env.CREDIT_PACK_QUANTITY = originalQuantity;
    }
  }

  it("uses defaults when env is unset", () => {
    delete process.env.CREDIT_PRICE;
    delete process.env.CREDIT_PACK_QUANTITY;

    try {
      assert.equal(creditPackUnitPriceUsd(), 0.299);
      assert.equal(creditPackQuantity(), 10);
      assert.ok(Math.abs(creditPackTotalPriceUsd() - 2.99) < 0.001);
      assert.equal(creditPackPriceDisplay(), "$2.99");
    } finally {
      restoreEnv();
    }
  });

  it("reads CREDIT_PRICE and CREDIT_PACK_QUANTITY from env", () => {
    process.env.CREDIT_PRICE = "0.5";
    process.env.CREDIT_PACK_QUANTITY = "20";

    try {
      const config = getCreditPackConfig();
      assert.equal(config.unitPriceUsd, 0.5);
      assert.equal(config.quantity, 20);
      assert.equal(config.totalPriceUsd, 10);
      assert.equal(config.priceDisplay, "$10");
    } finally {
      restoreEnv();
    }
  });
});
