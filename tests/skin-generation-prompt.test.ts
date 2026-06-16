import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { buildSkinGenerationSystemPrompt } from "@/lib/services/ai/skin-generation-prompt";

describe("buildSkinGenerationSystemPrompt", () => {
  it("includes only custom keys for the active skin", () => {
    const plate = buildSkinGenerationSystemPrompt("skin.plate");
    const base = buildSkinGenerationSystemPrompt("skin.base");

    assert.match(plate, /boardSurface/);
    assert.doesNotMatch(base, /boardSurface/);
    assert.match(base, /copper/);
  });

  it("does not include few-shot example payloads", () => {
    const prompt = buildSkinGenerationSystemPrompt("skin.base");
    assert.doesNotMatch(prompt, /dark purple aesthetic/);
    assert.doesNotMatch(prompt, /minimal white, editorial/);
  });
});
