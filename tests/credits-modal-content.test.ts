import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { getCreditsExhaustedModalContent } from "@/lib/billing/credits-modal-content";

describe("getCreditsExhaustedModalContent", () => {
  it("hides upgrade when billing is disabled", () => {
    const content = getCreditsExhaustedModalContent({
      billingEnabled: false,
      tier: "business",
    });

    assert.equal(content.showUpgrade, false);
    assert.equal(content.showBuyCredits, false);
    assert.match(content.description, /10 Cladly credits/);
  });

  it("offers credit pack on Studio when configured", () => {
    const content = getCreditsExhaustedModalContent({
      billingEnabled: true,
      creditPackAvailable: true,
      tier: "business",
    });

    assert.equal(content.showUpgrade, false);
    assert.equal(content.showBuyCredits, true);
    assert.match(content.description, /200 Cladly credits on Studio/);
    assert.match(content.buyCreditsLabel, /Buy 10 Cladly credits/);
  });

  it("offers Studio upgrade and credit pack on Pro", () => {
    const content = getCreditsExhaustedModalContent({
      billingEnabled: true,
      creditPackAvailable: true,
      tier: "pro",
    });

    assert.equal(content.showUpgrade, true);
    assert.equal(content.showBuyCredits, true);
    assert.equal(content.upgradeLabel, "Upgrade to Studio");
    assert.match(content.description, /50 Cladly credits on Pro/);
    assert.match(content.description, /200 total/);
  });

  it("offers plans on Launch", () => {
    const content = getCreditsExhaustedModalContent({
      billingEnabled: true,
      creditPackAvailable: false,
      tier: "free",
    });

    assert.equal(content.showUpgrade, true);
    assert.equal(content.showBuyCredits, false);
    assert.equal(content.upgradeLabel, "View plans");
    assert.match(content.description, /10 Cladly credits on Launch/);
  });
});
