import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  parseBlogPostSlugFromHref,
  sanitizeBlogInternalLinks,
} from "../lib/blog/internal-links";

describe("sanitizeBlogInternalLinks", () => {
  const allowed = new Set(["real-post", "another-post"]);

  it("keeps links to allowed slugs", () => {
    const input = "See [tips](/blog/real-post) for more.";
    assert.equal(sanitizeBlogInternalLinks(input, allowed), input);
  });

  it("strips links to unknown slugs but keeps anchor text", () => {
    const input = "See [fake guide](/blog/missing-post) for more.";
    assert.equal(
      sanitizeBlogInternalLinks(input, allowed),
      "See fake guide for more.",
    );
  });

  it("strips self-links when excludeSlug is set", () => {
    const input = "Read [this](/blog/current-post) again.";
    const withSelf = new Set(["current-post", "real-post"]);
    assert.equal(
      sanitizeBlogInternalLinks(input, withSelf, { excludeSlug: "current-post" }),
      "Read this again.",
    );
  });

  it("parses absolute blog URLs", () => {
    assert.equal(
      parseBlogPostSlugFromHref("https://cladly.bio/blog/real-post"),
      "real-post",
    );
  });

  it("leaves non-blog links unchanged", () => {
    const input = "Visit [Google](https://google.com) today.";
    assert.equal(sanitizeBlogInternalLinks(input, allowed), input);
  });
});
