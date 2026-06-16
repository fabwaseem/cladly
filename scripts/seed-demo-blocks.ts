/**
 * Seeds demo blocks covering every type and style variation for visual QA.
 *
 * Usage:
 *   npx tsx scripts/seed-demo-blocks.ts
 *   npx tsx scripts/seed-demo-blocks.ts --userId=<id>
 *   npx tsx scripts/seed-demo-blocks.ts --keep   # append instead of replacing
 */
import "dotenv/config";

import { PrismaClient, type Prisma } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

import type { ActionBlockAppearance } from "../lib/blocks/appearance";
import type {
  BlockConfigMap,
  BlockType,
  CalendarBlockConfig,
  DownloadBlockConfig,
  LinkBlockConfig,
  LinkGroupBlockConfig,
  ProductBlockConfig,
} from "../lib/blocks/types";

const DEFAULT_USER_ID = "viWXEVYRU1sI7f1rfVMqyxlFvFjK1o0T";

const DEMO_IMAGE =
  "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&q=80";
const GALLERY_IMAGES = [
  {
    imageUrl:
      "https://images.unsplash.com/photo-1550684846-fac9c5b4e853?w=600&q=80",
    title: "Neon city",
  },
  {
    imageUrl:
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80",
    title: "Alpine",
  },
  {
    imageUrl:
      "https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=600&q=80",
    title: "Coast",
  },
  {
    imageUrl:
      "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=600&q=80",
    title: "Mist",
  },
] as const;

type DemoBlock = {
  type: BlockType;
  config: BlockConfigMap[BlockType];
};

function createPrisma() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }
  const pool = new Pool({ connectionString: url });
  return new PrismaClient({ adapter: new PrismaPg(pool) });
}

function parseArgs(argv: string[]) {
  let userId = DEFAULT_USER_ID;
  let keep = false;

  for (const arg of argv) {
    if (arg === "--keep") {
      keep = true;
    } else if (arg.startsWith("--userId=")) {
      userId = arg.slice("--userId=".length);
    }
  }

  return { userId, keep };
}

function futureIso(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

function pushBlock<T extends BlockType>(
  blocks: DemoBlock[],
  type: T,
  config: BlockConfigMap[T],
) {
  blocks.push({ type, config });
}

function section(blocks: DemoBlock[], title: string) {
  pushBlock(blocks, "text", {
    content: title,
    style: "subheading",
    align: "center",
  });
}

function spacer(blocks: DemoBlock[]) {
  pushBlock(blocks, "divider", { style: "space", spacing: "sm" });
}

function withAppearance<T extends { appearance?: ActionBlockAppearance }>(
  config: T,
  appearance: ActionBlockAppearance,
): T {
  if (appearance === "default") {
    return config;
  }
  return { ...config, appearance };
}

/** Every block + style variation for skin / CSS QA. */
function buildDemoBlocks(): DemoBlock[] {
  const blocks: DemoBlock[] = [];

  pushBlock(blocks, "text", {
    content: "Block style showcase — all variations",
    style: "heading",
    align: "center",
  });
  spacer(blocks);

  // ── Text: style × align ──
  section(blocks, "Text — style × align");
  const textStyles = ["heading", "subheading", "paragraph"] as const;
  const textAligns = ["left", "center", "right"] as const;
  for (const style of textStyles) {
    for (const align of textAligns) {
      pushBlock(blocks, "text", {
        content: `Text · ${style} · ${align}`,
        style,
        align,
      });
    }
  }
  spacer(blocks);

  // ── Banner: accent / neutral / dark ──
  section(blocks, "Banner — style");
  const bannerStyles = ["accent", "neutral", "dark"] as const;
  for (const style of bannerStyles) {
    pushBlock(blocks, "banner", {
      title: `Banner · ${style}`,
      message: `Preview the ${style} banner style on this skin.`,
      url: "https://cladly.com",
      buttonLabel: "Learn more",
      style,
    });
  }
  spacer(blocks);

  // ── Divider: style × spacing ──
  section(blocks, "Divider — style × spacing");
  const dividerStyles = ["line", "dots", "space"] as const;
  const dividerSpacings = ["sm", "md", "lg"] as const;
  for (const style of dividerStyles) {
    for (const spacing of dividerSpacings) {
      pushBlock(blocks, "text", {
        content: `Divider · ${style} · ${spacing}`,
        style: "paragraph",
        align: "center",
      });
      pushBlock(blocks, "divider", { style, spacing });
    }
  }
  spacer(blocks);

  // ── Link: appearance ──
  section(blocks, "Link — appearance");
  const appearances: ActionBlockAppearance[] = ["default", "ghost", "underline"];
  for (const appearance of appearances) {
    pushBlock(
      blocks,
      "link",
      withAppearance<LinkBlockConfig>(
        {
          platform: "github",
          title: `Link · ${appearance}`,
          url: "https://github.com",
        },
        appearance,
      ),
    );
  }
  spacer(blocks);

  // ── Link group: appearance ──
  section(blocks, "Link group — appearance");
  for (const appearance of appearances) {
    pushBlock(
      blocks,
      "linkGroup",
      withAppearance<LinkGroupBlockConfig>(
        {
          title: `Link group · ${appearance}`,
          description: "Grouped outbound links.",
          items: [
            { platform: "twitter", title: "Twitter / X", url: "https://x.com" },
            {
              platform: "instagram",
              title: "Instagram",
              url: "https://instagram.com",
            },
            { platform: "custom", title: "Portfolio", url: "https://example.com" },
          ],
        },
        appearance,
      ),
    );
  }
  spacer(blocks);

  // ── Button: variant × size ──
  section(blocks, "Button — variant × size");
  const buttonVariants = ["fill", "outline", "soft"] as const;
  const buttonSizes = ["md", "lg"] as const;
  for (const variant of buttonVariants) {
    for (const size of buttonSizes) {
      pushBlock(blocks, "button", {
        label: `Button · ${variant} · ${size}`,
        url: "https://calendly.com",
        variant,
        size,
      });
    }
  }
  spacer(blocks);

  // ── Button group: layout × variant ──
  section(blocks, "Button group — layout × variant");
  const groupLayouts = ["stack", "grid"] as const;
  for (const layout of groupLayouts) {
    for (const variant of buttonVariants) {
      pushBlock(blocks, "buttonGroup", {
        title: `Buttons · ${layout} · ${variant}`,
        variant,
        size: "md",
        layout,
        items: [
          { label: "Primary", url: "https://example.com/a" },
          { label: "Secondary", url: "https://example.com/b" },
        ],
      });
    }
  }
  spacer(blocks);

  // ── Image ──
  section(blocks, "Image");
  pushBlock(blocks, "image", {
    url: DEMO_IMAGE,
    alt: "Abstract gradient artwork",
    caption: "Image with caption",
  });
  pushBlock(blocks, "image", {
    url: DEMO_IMAGE,
    alt: "Linked image",
    caption: "Image with link",
    linkUrl: "https://example.com",
  });
  spacer(blocks);

  // ── Gallery: columns ──
  section(blocks, "Gallery — columns");
  for (const columns of [2, 3] as const) {
    pushBlock(blocks, "gallery", {
      title: `Gallery · ${columns} columns`,
      columns,
      items: [...GALLERY_IMAGES],
    });
  }
  spacer(blocks);

  // ── Embeds ──
  section(blocks, "Video & music");
  pushBlock(blocks, "video", {
    url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    title: "Demo reel",
  });
  pushBlock(blocks, "music", {
    url: "https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT",
  });
  spacer(blocks);

  // ── Map: zoom levels ──
  section(blocks, "Map — zoom");
  for (const zoom of [8, 14, 18] as const) {
    pushBlock(blocks, "map", {
      address: "Brooklyn Bridge, New York, NY",
      label: `Map · zoom ${zoom}`,
      zoom,
    });
  }
  spacer(blocks);

  // ── Product: appearance ──
  section(blocks, "Product — appearance");
  for (const appearance of appearances) {
    pushBlock(
      blocks,
      "product",
      withAppearance<ProductBlockConfig>(
        {
          title: `Starter Kit · ${appearance}`,
          description: "Everything you need to launch your link page.",
          imageUrl:
            "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80",
          price: "29",
          currency: "USD",
          buyUrl: "https://shop.example.com/starter",
          buttonLabel: "Buy now",
        },
        appearance,
      ),
    );
  }
  spacer(blocks);

  // ── Calendar: mode × appearance ──
  section(blocks, "Calendar — mode × appearance");
  pushBlock(blocks, "calendar", {
    url: "https://calendly.com",
    title: "Calendar · embed",
    mode: "embed",
  });
  for (const appearance of appearances) {
    pushBlock(
      blocks,
      "calendar",
      withAppearance<CalendarBlockConfig>(
        {
          url: "https://calendly.com",
          title: `Calendar · link · ${appearance}`,
          mode: "link",
        },
        appearance,
      ),
    );
  }
  spacer(blocks);

  // ── Download: appearance ──
  section(blocks, "Download — appearance");
  for (const appearance of appearances) {
    pushBlock(
      blocks,
      "download",
      withAppearance<DownloadBlockConfig>(
        {
          title: `Media kit · ${appearance}`,
          description: "Logos, headshots, and brand guidelines.",
          fileUrl:
            "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
          buttonLabel: "Download PDF",
        },
        appearance,
      ),
    );
  }
  spacer(blocks);

  // ── Quote: align ──
  section(blocks, "Quote — align");
  for (const align of ["left", "center"] as const) {
    pushBlock(blocks, "quote", {
      quote: `Quote block aligned ${align} — Cladly makes it effortless to build a page that feels like you.`,
      author: "Alex Rivera",
      role: "Creator",
      align,
    });
  }
  spacer(blocks);

  // ── Stats: item count (grid columns) ──
  section(blocks, "Stats — item count");
  const statSets = [
    [
      { value: "12K+", label: "Followers" },
      { value: "48", label: "Projects" },
    ],
    [
      { value: "12K+", label: "Followers" },
      { value: "48", label: "Projects" },
      { value: "6yr", label: "Experience" },
    ],
    [
      { value: "12K+", label: "Followers" },
      { value: "48", label: "Projects" },
      { value: "6yr", label: "Experience" },
      { value: "99%", label: "Satisfaction" },
    ],
  ] as const;
  for (const items of statSets) {
    pushBlock(blocks, "stats", {
      title: `Stats · ${items.length} items`,
      items: [...items],
    });
  }
  spacer(blocks);

  // ── Countdown: showLabels ──
  section(blocks, "Countdown — showLabels");
  for (const showLabels of [true, false] as const) {
    pushBlock(blocks, "countdown", {
      title: `Launch countdown · labels ${showLabels ? "on" : "off"}`,
      targetDate: futureIso(90),
      showLabels,
    });
  }
  spacer(blocks);

  // ── Contact: collectName × collectPhone ──
  section(blocks, "Contact — field options");
  const contactFlags = [
    { collectName: false, collectPhone: false },
    { collectName: true, collectPhone: false },
    { collectName: false, collectPhone: true },
    { collectName: true, collectPhone: true },
  ] as const;
  for (const flags of contactFlags) {
    const parts = [
      flags.collectName ? "name" : null,
      "email",
      flags.collectPhone ? "phone" : null,
      "message",
    ].filter(Boolean);
    pushBlock(blocks, "contact", {
      title: `Contact · ${parts.join(" + ")}`,
      description: "Send a message — submissions appear in your Audience tab.",
      ...flags,
      buttonLabel: "Send message",
    });
  }
  spacer(blocks);

  // ── Single-instance blocks ──
  section(blocks, "Social, FAQ, newsletter");
  pushBlock(blocks, "social", {
    items: [
      { platform: "twitter", url: "https://x.com" },
      { platform: "instagram", url: "https://instagram.com" },
      { platform: "youtube", url: "https://youtube.com" },
      { platform: "tiktok", url: "https://tiktok.com" },
      { platform: "linkedin", url: "https://linkedin.com" },
    ],
  });
  pushBlock(blocks, "faq", {
    title: "FAQ",
    items: [
      {
        question: "What is this page?",
        answer:
          "A demo profile with every block type and style variation for visual QA.",
      },
      {
        question: "Can I reorder blocks?",
        answer: "Yes — drag and drop blocks in your dashboard.",
      },
      {
        question: "Do all skins support every block?",
        answer:
          "Every skin renders all block types; each skin uses a different layout.",
      },
    ],
  });
  pushBlock(blocks, "newsletter", {
    title: "Join the list",
    description: "Get updates when new features ship.",
    buttonLabel: "Subscribe",
  });

  return blocks;
}

async function main() {
  const { userId, keep } = parseArgs(process.argv.slice(2));
  const prisma = createPrisma();
  const demoBlocks = buildDemoBlocks();

  try {
    const profile = await prisma.profile.findFirst({
      where: { userId },
      orderBy: { createdAt: "asc" },
      select: { id: true, username: true, _count: { select: { blocks: true } } },
    });

    if (!profile) {
      console.error(`No profile found for userId: ${userId}`);
      process.exit(1);
    }

    console.log(`Profile: @${profile.username} (${profile.id})`);
    console.log(`Existing blocks: ${profile._count.blocks}`);

    if (!keep) {
      const deleted = await prisma.block.deleteMany({
        where: { profileId: profile.id },
      });
      console.log(`Removed ${deleted.count} existing block(s).`);
    }

    const startPosition = keep ? profile._count.blocks : 0;

    const data = demoBlocks.map((block, index) => ({
      profileId: profile.id,
      type: block.type,
      config: block.config as Prisma.InputJsonValue,
      position: startPosition + index,
      enabled: true,
    }));

    const result = await prisma.block.createMany({ data });

    console.log(`Created ${result.count} demo blocks (${demoBlocks.length} total).`);
    console.log(`Open /@${profile.username} to preview.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
