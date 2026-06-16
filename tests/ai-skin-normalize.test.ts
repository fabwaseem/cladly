import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { SkinTokensPartialSchema } from "@/lib/skins/tokens-schema";
import { coerceAiSkinPayload } from "@/lib/skins/ai-normalize";

describe("coerceAiSkinPayload", () => {
  it("converts numeric tracking values to em strings", () => {
    const coerced = coerceAiSkinPayload({
      typography: {
        trackingDisplay: 0.02,
        trackingLabel: 0.08,
      },
    }) as { typography: { trackingDisplay: string; trackingLabel: string } };

    assert.equal(coerced.typography.trackingDisplay, "0.02em");
    assert.equal(coerced.typography.trackingLabel, "0.08em");

    const validated = SkinTokensPartialSchema.parse(coerced);
    assert.equal(validated.typography?.trackingDisplay, "0.02em");
  });

  it("maps numeric avatarSize and contentWidth to enums", () => {
    const coerced = coerceAiSkinPayload({
      layout: {
        avatarSize: 112,
        contentWidth: 520,
      },
    }) as { layout: { avatarSize: string; contentWidth: string } };

    assert.equal(coerced.layout.avatarSize, "lg");
    assert.equal(coerced.layout.contentWidth, "md");
    SkinTokensPartialSchema.parse(coerced);
  });

  it("fixes patternSize number and clamps noiseSize", () => {
    const coerced = coerceAiSkinPayload({
      background: {
        patternSize: 18,
        noiseSize: 1.2,
      },
    }) as { background: { patternSize: string; noiseSize: number } };

    assert.equal(coerced.background.patternSize, "18px 18px");
    assert.equal(coerced.background.noiseSize, 64);
    SkinTokensPartialSchema.parse(coerced);
  });

  it("accepts the wedding elegance failure payload after coercion", () => {
    const raw = {
      typography: {
        trackingDisplay: 0.02,
        trackingLabel: 0.08,
        fontDisplay: "Playfair Display, serif",
      },
      layout: {
        avatarSize: "lg",
        contentWidth: "md",
      },
      background: {
        type: "pattern",
        patternSize: "240px 240px",
        noiseSize: 192,
      },
    };

    const validated = SkinTokensPartialSchema.parse(coerceAiSkinPayload(raw));
    assert.equal(validated.typography?.trackingDisplay, "0.02em");
    assert.equal(validated.typography?.trackingLabel, "0.08em");
  });
});
