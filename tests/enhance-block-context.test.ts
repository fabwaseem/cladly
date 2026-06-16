import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { BlockDto } from "@/lib/api/types";
import type { BlockData } from "@/lib/blocks/types";
import {
  serializeBlockForEnhancement,
  serializeBlocksForEnhancement,
} from "@/lib/page-enhancement/block-context";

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

describe("serializeBlockForEnhancement", () => {
  it("skips non-enhanceable block types", () => {
    assert.equal(
      serializeBlockForEnhancement(
        block("image", { url: "https://cdn.example.com/a.jpg", alt: "Photo" }),
      ),
      null,
    );
  });

  it("keeps URLs and copy without appearance noise", () => {
    const result = serializeBlockForEnhancement(
      block("link", {
        platform: "custom",
        title: "Portfolio",
        url: "https://example.com/work",
        appearance: "ghost",
      }),
    );

    assert.deepEqual(result, {
      type: "link",
      title: "Portfolio",
      url: "https://example.com/work",
      platform: "custom",
    });
  });

  it("includes FAQ content for rewriting", () => {
    const result = serializeBlockForEnhancement(
      block("faq", {
        title: "FAQ",
        items: [{ question: "Rates?", answer: "From $500." }],
      }),
    );

    assert.equal(result?.type, "faq");
    assert.equal(
      (result as { items?: unknown[] } | null)?.items?.length,
      1,
    );
  });
});

describe("serializeBlocksForEnhancement", () => {
  it("separates enhanceable and media blocks", () => {
    const { blocks, nonEnhanceable } = serializeBlocksForEnhancement([
      block("text", { content: "Hi", style: "heading", align: "center" }),
      block("gallery", { columns: 2, items: [] }),
    ]);

    assert.equal(blocks.length, 1);
    assert.equal(nonEnhanceable.length, 1);
    assert.equal(nonEnhanceable[0]?.type, "gallery");
  });
});
