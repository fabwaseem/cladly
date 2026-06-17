import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { getPlanMarketingFeatures } from "@/lib/billing/plan-marketing-features";
import { hasFeature } from "@/lib/billing/plans";

describe("skin customization marketing vs gates", () => {
  it("shows skin customization as excluded on Launch", () => {
    const sections = getPlanMarketingFeatures("free");
    const pages = sections.find((section) => section.title === "Pages & skins");
    const feature = pages?.items.find((item) => item.id === "skin-customization");

    assert.equal(feature?.included, false);
    assert.equal(hasFeature("free", "colorEditing"), false);
    assert.equal(hasFeature("free", "customSkinPreset"), false);
  });

  it("shows skin customization on Pro and Studio", () => {
    for (const tier of ["pro", "business"] as const) {
      const sections = getPlanMarketingFeatures(tier);
      const pages = sections.find((section) => section.title === "Pages & skins");
      const feature = pages?.items.find((item) => item.id === "skin-customization");

      assert.equal(feature?.included, true);
      assert.equal(hasFeature(tier, "colorEditing"), true);
      assert.equal(hasFeature(tier, "customSkinPreset"), true);
    }
  });
});
