import type { Root, Element, Text } from "hast";
import { visit } from "unist-util-visit";

type LinkRule = {
  pattern: RegExp;
  href: string;
};

const LINK_RULES: LinkRule[] = [
  {
    pattern: /linktree alternatives/i,
    href: "/blog/linktree-vs-beacons-vs-cladly",
  },
  {
    pattern: /\b(analytics|track clicks)\b/i,
    href: "/blog/track-link-clicks-instagram-bio",
  },
  {
    pattern: /\bInstagram\b/,
    href: "/blog/how-to-add-link-in-bio-instagram",
  },
];

function splitTextWithLinks(
  value: string,
  rules: LinkRule[],
): (Text | Element)[] {
  let remaining = value;
  const nodes: (Text | Element)[] = [];
  let linked = false;

  for (const rule of rules) {
    if (linked) break;
    const match = rule.pattern.exec(remaining);
    if (!match || match.index === undefined) continue;

    const before = remaining.slice(0, match.index);
    const matched = match[0];
    const after = remaining.slice(match.index + matched.length);

    if (before) nodes.push({ type: "text", value: before });
    nodes.push({
      type: "element",
      tagName: "a",
      properties: { href: rule.href },
      children: [{ type: "text", value: matched }],
    });
    if (after) nodes.push({ type: "text", value: after });
    linked = true;
  }

  if (!linked) {
    nodes.push({ type: "text", value: remaining });
  }

  return nodes;
}

export function rehypeInternalLinks() {
  return (tree: Root) => {
    visit(tree, "text", (node, index, parent) => {
      if (!parent || index === undefined || typeof index !== "number") return;
      if (parent.type !== "element") return;
      if (parent.tagName === "a") return;
      if (parent.tagName !== "p") return;

      const value = node.value;
      if (!LINK_RULES.some((rule) => rule.pattern.test(value))) return;

      const replacement = splitTextWithLinks(value, LINK_RULES);
      if (replacement.length === 1 && replacement[0].type === "text") return;

      (parent.children as (Text | Element)[]).splice(index, 1, ...replacement);
    });
  };
}
