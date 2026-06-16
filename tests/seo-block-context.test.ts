import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { BlockDto } from "@/lib/api/types";
import type { BlockData } from "@/lib/blocks/types";
import {
  serializeBlockForSeo,
  serializeBlocksForSeo,
} from "@/lib/seo-generation/block-context";

function block<T extends BlockData["type"]>(
  type: T,
  config: Extract<BlockData, { type: T }>["config"],
  enabled = true,
): BlockDto {
  return {
    id: "b1",
    type,
    enabled,
    position: 0,
    config,
  } as BlockDto;
}

describe("serializeBlockForSeo", () => {
  it("skips non-SEO blocks", () => {
    assert.equal(
      serializeBlockForSeo(
        block("divider", { style: "line", spacing: "md" }),
      ),
      null,
    );
    assert.equal(
      serializeBlockForSeo(
        block("embed", { url: "https://calendly.com/foo", title: "Book" }),
      ),
      null,
    );
    assert.equal(
      serializeBlockForSeo(
        block("countdown", { title: "Launch", targetDate: "2026-12-01", showLabels: true }),
      ),
      null,
    );
  });

  it("omits URLs and keeps compact text fields", () => {
    const result = serializeBlockForSeo(
      block("link", {
        platform: "youtube",
        title: "My Channel",
        url: "https://www.youtube.com/@fab",
      }),
    );

    assert.deepEqual(result, {
      type: "link",
      title: "My Channel",
      platform: "youtube",
      domain: "youtube.com",
    });
  });

  it("includes FAQ Q&A without full config noise", () => {
    const result = serializeBlockForSeo(
      block("faq", {
        title: "Common questions",
        items: [{ question: "What do you do?", answer: "I build products." }],
      }),
    );

    assert.equal(result?.type, "faq");
    assert.equal(
      (result as { items?: { q: string }[] } | null)?.items?.length,
      1,
    );
  });
});

describe("serializeBlocksForSeo", () => {
  it("filters disabled and irrelevant blocks", () => {
    const blocks = serializeBlocksForSeo([
      block("text", { content: "Hello", style: "heading", align: "center" }),
      block("divider", { style: "line", spacing: "md" }),
      block("link", { platform: "custom", title: "", url: "" }, false),
    ]);

    assert.equal(blocks.length, 1);
    assert.equal(blocks[0]?.type, "text");
  });
});
