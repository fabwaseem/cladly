import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { getCreditsExhaustedModalContent } from "@/lib/billing/credits-modal-content";

describe("getCreditsExhaustedModalContent", () => {
  it("hides upgrade when billing is disabled", () => {
    const content = getCreditsExhaustedModalContent({
      billingEnabled: false,
      tier: "business",
      periodEnd: "2026-07-01T00:00:00.000Z",
    });

    assert.equal(content.showUpgrade, false);
    assert.match(content.description, /5 AI credits/);
  });

  it("hides upgrade on Studio", () => {
    const content = getCreditsExhaustedModalContent({
      billingEnabled: true,
      tier: "business",
      periodEnd: "2026-07-01T00:00:00.000Z",
    });

    assert.equal(content.showUpgrade, false);
    assert.match(content.description, /300 Studio AI credits/);
  });

  it("offers Studio upgrade on Pro", () => {
    const content = getCreditsExhaustedModalContent({
      billingEnabled: true,
      tier: "pro",
      periodEnd: "2026-07-01T00:00:00.000Z",
    });

    assert.equal(content.showUpgrade, true);
    assert.equal(content.upgradeLabel, "Upgrade to Studio");
    assert.match(content.description, /75 Pro AI credits/);
    assert.match(content.description, /300 credits per month/);
  });

  it("offers plans on Launch", () => {
    const content = getCreditsExhaustedModalContent({
      billingEnabled: true,
      tier: "free",
      periodEnd: "2026-07-01T00:00:00.000Z",
    });

    assert.equal(content.showUpgrade, true);
    assert.equal(content.upgradeLabel, "View plans");
    assert.match(content.description, /5 Launch AI credits/);
  });
});
