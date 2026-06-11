/**
 * Seeds one demo block of every type for a profile (by userId).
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

import { BLOCK_TYPES } from "../lib/blocks/types";
import type { BlockConfigMap, BlockType } from "../lib/blocks/types";

const DEFAULT_USER_ID = "viWXEVYRU1sI7f1rfVMqyxlFvFjK1o0T";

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

/** Rich demo config per block type — used to preview every renderer. */
const DEMO_CONFIGS: { [T in BlockType]: BlockConfigMap[T] } = {
  text: {
    content: "Demo showcase — every block type",
    style: "heading",
    align: "center",
  },
  banner: {
    title: "New drop live now",
    message: "Explore every block type on this demo page.",
    url: "https://cladly.com",
    buttonLabel: "Learn more",
    style: "accent",
  },
  link: {
    platform: "github",
    title: "GitHub",
    url: "https://github.com",
  },
  button: {
    label: "Book a call",
    url: "https://calendly.com",
    variant: "fill",
    size: "lg",
  },
  linkGroup: {
    title: "Quick links",
    description: "A grouped set of outbound links.",
    items: [
      { platform: "twitter", title: "Twitter / X", url: "https://x.com" },
      { platform: "instagram", title: "Instagram", url: "https://instagram.com" },
      { platform: "custom", title: "Portfolio", url: "https://example.com" },
    ],
  },
  buttonGroup: {
    title: "Choose your path",
    variant: "outline",
    size: "md",
    layout: "grid",
    items: [
      { label: "Shop", url: "https://shop.example.com" },
      { label: "Blog", url: "https://blog.example.com" },
    ],
  },
  social: {
    items: [
      { platform: "twitter", url: "https://x.com" },
      { platform: "instagram", url: "https://instagram.com" },
      { platform: "youtube", url: "https://youtube.com" },
      { platform: "tiktok", url: "https://tiktok.com" },
      { platform: "linkedin", url: "https://linkedin.com" },
    ],
  },
  stats: {
    title: "By the numbers",
    items: [
      { value: "12K+", label: "Followers" },
      { value: "48", label: "Projects" },
      { value: "6yr", label: "Experience" },
    ],
  },
  quote: {
    quote: "Cladly makes it effortless to build a page that actually feels like you.",
    author: "Alex Rivera",
    role: "Creator",
    align: "center",
  },
  divider: {
    style: "dots",
    spacing: "md",
  },
  image: {
    url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&q=80",
    alt: "Abstract gradient artwork",
    caption: "Featured work — demo image block",
    radius: "xl",
  },
  gallery: {
    title: "Portfolio grid",
    columns: 2,
    items: [
      {
        imageUrl: "https://images.unsplash.com/photo-1550684846-fac9c5b4e853?w=600&q=80",
        title: "Neon city",
      },
      {
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80",
        title: "Alpine",
      },
      {
        imageUrl: "https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=600&q=80",
        title: "Coast",
      },
      {
        imageUrl: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=600&q=80",
        title: "Mist",
      },
    ],
  },
  video: {
    url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    title: "Demo reel",
  },
  music: {
    url: "https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT",
  },
  product: {
    title: "Starter Kit",
    description: "Everything you need to launch your link page.",
    imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80",
    price: "29",
    currency: "USD",
    buyUrl: "https://shop.example.com/starter",
    buttonLabel: "Buy now",
  },
  calendar: {
    url: "https://calendly.com",
    title: "Schedule a chat",
    mode: "link",
  },
  countdown: {
    title: "Launch countdown",
    targetDate: futureIso(90),
    showLabels: true,
  },
  faq: {
    title: "FAQ",
    items: [
      {
        question: "What is this page?",
        answer: "A demo profile with one of every Cladly block type so you can preview layouts and skins.",
      },
      {
        question: "Can I reorder blocks?",
        answer: "Yes — drag and drop blocks in your dashboard to change the order.",
      },
      {
        question: "Do all skins support every block?",
        answer: "Every skin renders all block types, but each skin uses a different grid layout.",
      },
    ],
  },
  map: {
    address: "Brooklyn Bridge, New York, NY",
    label: "Studio location",
    zoom: 14,
  },
  newsletter: {
    title: "Join the list",
    description: "Get updates when new features ship.",
    buttonLabel: "Subscribe",
  },
  contact: {
    title: "Say hello",
    description: "Send a message — submissions appear in your Audience tab.",
    collectName: true,
    collectPhone: false,
    buttonLabel: "Send message",
  },
  download: {
    title: "Media kit",
    description: "Logos, headshots, and brand guidelines.",
    fileUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
    buttonLabel: "Download PDF",
  },
};

async function main() {
  const { userId, keep } = parseArgs(process.argv.slice(2));
  const prisma = createPrisma();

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

    const data = BLOCK_TYPES.map((type, index) => ({
      profileId: profile.id,
      type,
      config: DEMO_CONFIGS[type] as Prisma.InputJsonValue,
      position: startPosition + index,
      enabled: true,
    }));

    const result = await prisma.block.createMany({ data });

    console.log(`Created ${result.count} demo blocks (${BLOCK_TYPES.length} types).`);
    console.log(`Open /@${profile.username} to preview.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
