import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  priceIdsFromTransaction,
  transactionIncludesCreditPack,
} from "@/lib/billing/credit-pack";

describe("credit pack webhook transaction parsing", () => {
  const original = process.env.PADDLE_PRICE_CREDIT_PACK;

  it("extracts price ids from transaction line items", () => {
    const tx = {
      items: [
        { price: { id: "pri_pack" } },
        { price: { id: "pri_other" } },
        {},
        null,
      ],
    };

    assert.deepEqual(priceIdsFromTransaction(tx), ["pri_pack", "pri_other"]);
    assert.deepEqual(priceIdsFromTransaction({ items: "bad" }), []);
    assert.deepEqual(priceIdsFromTransaction({}), []);
  });

  it("detects credit pack purchases for transaction.completed without subscription", () => {
    process.env.PADDLE_PRICE_CREDIT_PACK = "pri_test_credit_pack";

    try {
      const creditPackTx = {
        subscriptionId: null,
        customerId: "ctm_123",
        items: [{ price: { id: "pri_test_credit_pack" } }],
      };

      const subscriptionTx = {
        subscriptionId: "sub_456",
        customerId: "ctm_123",
        items: [{ price: { id: "pri_test_credit_pack" } }],
      };

      const otherOneTimeTx = {
        customerId: "ctm_123",
        items: [{ price: { id: "pri_unrelated" } }],
      };

      assert.equal(transactionIncludesCreditPack(creditPackTx), true);
      assert.equal(transactionIncludesCreditPack(subscriptionTx), true);
      assert.equal(transactionIncludesCreditPack(otherOneTimeTx), false);
    } finally {
      if (original === undefined) {
        delete process.env.PADDLE_PRICE_CREDIT_PACK;
      } else {
        process.env.PADDLE_PRICE_CREDIT_PACK = original;
      }
    }
  });
});
