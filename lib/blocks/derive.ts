import type { BlockData } from "@/lib/blocks/types";
import { getPlatform } from "@/lib/links/platforms";
import type { BioLink } from "@/lib/skins/types";

/**
 * Projects blocks onto the legacy link shape so skins that only know how to
 * render link buttons still show something sensible.
 */
export function bioLinksFromBlocks(blocks: BlockData[]): BioLink[] {
  const links: BioLink[] = [];

  for (const block of blocks) {
    switch (block.type) {
      case "link":
        links.push({
          id: block.id,
          platform: block.config.platform,
          title: block.config.title,
          url: block.config.url,
        });
        break;
      case "linkGroup":
        for (const [index, item] of block.config.items.entries()) {
          links.push({
            id: `${block.id}:${index}`,
            platform: item.platform,
            title: item.title,
            url: item.url,
          });
        }
        break;
      case "button":
        links.push({
          id: block.id,
          platform: "custom",
          title: block.config.label,
          url: block.config.url,
        });
        break;
      case "buttonGroup":
        for (const [index, item] of block.config.items.entries()) {
          links.push({
            id: `${block.id}:${index}`,
            platform: "custom",
            title: item.label,
            url: item.url,
          });
        }
        break;
      case "product":
        links.push({
          id: block.id,
          platform: "custom",
          title: block.config.title,
          url: block.config.buyUrl,
        });
        break;
      case "calendar":
        links.push({
          id: block.id,
          platform: "calendly",
          title: block.config.title ?? "Book a time",
          url: block.config.url,
        });
        break;
      case "social":
        for (const [index, item] of block.config.items.entries()) {
          links.push({
            id: `${block.id}:${index}`,
            platform: item.platform,
            title: getPlatform(item.platform).name,
            url: item.url,
          });
        }
        break;
      case "banner":
        if (block.config.url) {
          links.push({
            id: block.id,
            platform: "custom",
            title: block.config.buttonLabel ?? block.config.title,
            url: block.config.url,
          });
        }
        break;
      case "download":
        links.push({
          id: block.id,
          platform: "custom",
          title: block.config.title,
          url: block.config.fileUrl,
        });
        break;
      default:
        break;
    }
  }

  return links;
}
