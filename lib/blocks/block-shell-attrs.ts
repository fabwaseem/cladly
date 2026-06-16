import type { BioBlock } from "@/lib/skins/types";

/** Data attributes on `.bio-block` for block-specific CSS in `app/styles/blocks/`. */
export function blockShellAttrs(block: BioBlock): Record<string, string> {
  switch (block.type) {
    case "text":
      return {
        "data-text-style": block.config.style,
        "data-text-align": block.config.align,
      };
    case "divider":
      return {
        "data-divider-style": block.config.style,
        "data-divider-spacing": block.config.spacing,
      };
    case "banner":
      return { "data-banner-style": block.config.style };
    case "quote":
      return { "data-quote-align": block.config.align };
    case "button":
      return {
        "data-button-variant": block.config.variant,
        "data-button-size": block.config.size,
      };
    case "buttonGroup":
      return {
        "data-button-variant": block.config.variant,
        "data-button-size": block.config.size,
        "data-button-layout": block.config.layout,
      };
    case "gallery":
      return { "data-gallery-columns": String(block.config.columns) };
    case "calendar":
      return { "data-calendar-mode": block.config.mode };
    case "map":
      return { "data-map-zoom": String(block.config.zoom) };
    case "countdown":
      return {
        "data-countdown-show-labels": String(block.config.showLabels),
      };
    case "contact": {
      const attrs: Record<string, string> = {};
      if (block.config.collectName) attrs["data-contact-collect-name"] = "true";
      if (block.config.collectPhone) attrs["data-contact-collect-phone"] = "true";
      return attrs;
    }
    case "stats":
      return { "data-stats-count": String(block.config.items.length) };
    default:
      return {};
  }
}
