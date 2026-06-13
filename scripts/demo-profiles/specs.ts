import type { BlockConfigMap, BlockType } from "../../lib/blocks/types";
import type { ProfileType } from "../../lib/profile/types";
import { DEFAULT_SKIN_ID, getSkinMeta, SKINS } from "../../lib/skins/registry";
import { BUSINESS_BRAND } from "./business-brand";
import { PHOTOS, u } from "./images";

export type DemoBlockSpec = {
  [K in BlockType]: { type: K; config: BlockConfigMap[K] };
}[BlockType];

export type DemoProfileSpec = {
  username: string;
  skinId: string;
  profileType: ProfileType;
  displayName: string;
  bio: string;
  profession: string | null;
  accentColor: string;
  fontId: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  themeColor: string;
  /** When false, seed skips replacing blocks (default true for demos). */
  replaceBlocksOnSeed?: boolean;
  blocks: DemoBlockSpec[];
};

function futureIso(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

function b<T extends BlockType>(
  type: T,
  config: BlockConfigMap[T],
): Extract<DemoBlockSpec, { type: T }> {
  return { type, config } as Extract<DemoBlockSpec, { type: T }>;
}

const CLADLY_RAW: Omit<DemoProfileSpec, "profileType" | "seoKeywords"> & {
  profileType?: ProfileType;
  seoKeywords?: string;
} = {
  username: "cladly",
  skinId: DEFAULT_SKIN_ID,
  displayName: "Cladly",
  bio: "Beautiful link-in-bio pages with profession-tailored skins, rich blocks, and analytics — built for creators, clinics, studios, and everyone in between.",
  profession: "entrepreneur",
  accentColor: "#5B4FE8",
  fontId: "syne",
  seoTitle: "Cladly — Link-in-bio pages with skins for every profession",
  seoDescription:
    "Explore Cladly demo pages: tailored skins, rich blocks, and analytics for creators, doctors, architects, and more.",
  themeColor: "#5B4FE8",
  blocks: [
    b("banner", {
      title: "14 skins. One platform.",
      message: "Every demo page on cladly.bio showcases a live skin with real blocks.",
      url: "https://cladly.com",
      buttonLabel: "Start free",
      style: "accent",
    }),
    b("text", {
      content: "Built for how you work",
      style: "heading",
      align: "center",
    }),
    b("image", {
      url: u(PHOTOS.cladlyHero, 1200),
      alt: "Abstract indigo gradient artwork",
      caption: "The Cladly house look — warm canvas, layered cards, indigo accents",
      radius: "xl",
    }),
    b("buttonGroup", {
      title: "Get started",
      variant: "fill",
      size: "lg",
      layout: "stack",
      items: [
        { label: "Create your page", url: "https://cladly.com/signup" },
        { label: "Browse skin demos", url: "https://cladly.com/#skins" },
      ],
    }),
    b("stats", {
      title: "Platform",
      items: [
        { value: "14", label: "Live skins" },
        { value: "22+", label: "Block types" },
        { value: "∞", label: "Links" },
      ],
    }),
    b("linkGroup", {
      title: "Explore demos",
      description: "One profile per skin — tap through to see layout and typography.",
      items: [
        { platform: "custom", title: "Terminal — Developers", url: "https://cladly.bio/terminal" },
        { platform: "custom", title: "Atelier — Designers", url: "https://cladly.bio/atelier" },
        { platform: "custom", title: "Rounds — Doctors", url: "https://cladly.bio/rounds" },
        { platform: "custom", title: "Blueprint — Architects", url: "https://cladly.bio/blueprint" },
      ],
    }),
    b("gallery", {
      title: "Product shots",
      columns: 2,
      items: [
        { imageUrl: u(PHOTOS.cladlyUi, 600), title: "Editor" },
        { imageUrl: u(PHOTOS.cladlyMobile, 600), title: "Mobile preview" },
        { imageUrl: u(PHOTOS.cladlyTeam, 600), title: "For teams" },
        { imageUrl: u(PHOTOS.designMinimal, 600), title: "Skins" },
      ],
    }),
    b("quote", {
      quote: "Finally a link page that feels designed — not templated.",
      author: "Maya Chen",
      role: "Product designer",
      align: "center",
    }),
    b("faq", {
      title: "FAQ",
      items: [
        {
          question: "What is Cladly?",
          answer:
            "Cladly is a link-in-bio platform with profession-specific skins, rich content blocks, and built-in analytics.",
        },
        {
          question: "Can I try skins before publishing?",
          answer: "Yes — preview any skin in the dashboard phone frame before you go live.",
        },
        {
          question: "Are these demo pages real?",
          answer: "Each /@* URL is a live published profile showcasing that skin with realistic sample content.",
        },
      ],
    }),
    b("newsletter", {
      title: "Ship notes",
      description: "New skins, blocks, and product updates — no spam.",
      buttonLabel: "Subscribe",
    }),
    b("social", {
      items: [
        { platform: "twitter", url: "https://x.com/cladly" },
        { platform: "instagram", url: "https://instagram.com/cladly" },
        { platform: "linkedin", url: "https://linkedin.com/company/cladly" },
        { platform: "youtube", url: "https://youtube.com/@cladly" },
      ],
    }),
  ],
};

const SKIN_DEMO_CONTENT: Array<
  Omit<DemoProfileSpec, "profileType" | "seoKeywords"> & {
    profileType?: ProfileType;
    seoKeywords?: string;
  }
> = [
  {
    username: "terminal",
    skinId: "skin.terminal",
    displayName: "Jordan Keane",
    bio: "Staff engineer · open source · TypeScript, Rust, and terminal aesthetics. Building dev tools by day, side projects by night.",
    profession: "developer",
    accentColor: "#4ADE80",
    fontId: "jetbrains-mono",
    seoTitle: "Jordan Keane — Developer link page (Terminal skin)",
    seoDescription: "Repos, talks, and hiring — rendered in the Cladly Terminal skin.",
    themeColor: "#0a0f0a",
    blocks: [
      b("text", { content: "~/projects", style: "heading", align: "left" }),
      b("image", {
        url: u(PHOTOS.codeTerminal, 1000),
        alt: "Developer coding on a dark IDE theme",
        caption: "Currently shipping: a zero-config CLI for design tokens",
        radius: "md",
      }),
      b("linkGroup", {
        title: "repos/",
        items: [
          { platform: "github", title: "github.com/jkeane", url: "https://github.com" },
          { platform: "custom", title: "npm packages", url: "https://www.npmjs.com" },
          { platform: "custom", title: "technical blog", url: "https://example.com/blog" },
        ],
      }),
      b("button", {
        label: "Book office hours",
        url: "https://calendly.com",
        variant: "outline",
        size: "lg",
      }),
      b("stats", {
        title: "metrics.json",
        items: [
          { value: "12yr", label: "experience" },
          { value: "48", label: "OSS repos" },
          { value: "3", label: "patents" },
        ],
      }),
      b("video", {
        url: "https://www.youtube.com/watch?v=8aGhZQkoFbQ",
        title: "What the heck is the event loop?",
      }),
      b("quote", {
        quote: "Make it work, make it right, make it fast — then automate it.",
        author: "Jordan Keane",
        role: "Staff engineer",
        align: "left",
      }),
      b("social", {
        items: [
          { platform: "github", url: "https://github.com" },
          { platform: "twitter", url: "https://x.com" },
          { platform: "linkedin", url: "https://linkedin.com" },
          { platform: "custom", url: "https://dev.to" },
        ],
      }),
      b("download", {
        title: "resume.pdf",
        description: "PDF résumé + headshot pack for press.",
        fileUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
        buttonLabel: "Download",
      }),
    ],
  },
  {
    username: "atelier",
    skinId: "skin.atelier",
    displayName: "Elena Voss",
    bio: "Brand & editorial designer — identity systems, art direction, and quiet typography for culture and fashion clients.",
    profession: "ui-ux-designer",
    accentColor: "#A16207",
    fontId: "syne",
    seoTitle: "Elena Voss — Portfolio (Atelier skin)",
    seoDescription: "Selected work, press, and contact — Atelier skin demo on Cladly.",
    themeColor: "#FAF7F2",
    blocks: [
      b("text", { content: "Selected work", style: "heading", align: "left" }),
      b("image", {
        url: u(PHOTOS.designStudio, 1200),
        alt: "Minimal design studio desk with swatches",
        caption: "Studio 04 — Spring identity refresh for Maison Lune",
        radius: "none",
      }),
      b("gallery", {
        title: "Index",
        columns: 2,
        items: [
          { imageUrl: u(PHOTOS.designTypography, 600), title: "Typographic poster series" },
          { imageUrl: u(PHOTOS.designPalette, 600), title: "Color system — Verdant" },
          { imageUrl: u(PHOTOS.designMinimal, 600), title: "Lookbook layout" },
          { imageUrl: u(PHOTOS.cladlyUi, 600), title: "Digital editorial" },
        ],
      }),
      b("linkGroup", {
        title: "Press & links",
        items: [
          { platform: "custom", title: "Behance portfolio", url: "https://behance.net" },
          { platform: "custom", title: "Are.na moodboards", url: "https://are.na" },
          { platform: "instagram", title: "Instagram", url: "https://instagram.com" },
        ],
      }),
      b("button", {
        label: "Request portfolio PDF",
        url: "mailto:hello@example.com",
        variant: "outline",
        size: "md",
      }),
      b("quote", {
        quote: "Restraint is the loudest thing in the room.",
        author: "Elena Voss",
        role: "Design director",
        align: "left",
      }),
      b("divider", { style: "line", spacing: "md" }),
      b("contact", {
        title: "Commission",
        description: "New projects — tell me about timeline and scope.",
        collectName: true,
        collectPhone: false,
        buttonLabel: "Send inquiry",
      }),
      b("social", {
        items: [
          { platform: "instagram", url: "https://instagram.com" },
          { platform: "linkedin", url: "https://linkedin.com" },
          { platform: "custom", url: "https://dribbble.com" },
        ],
      }),
    ],
  },
  {
    username: "encore",
    skinId: "skin.encore",
    displayName: "Nova Reyes",
    bio: "Indie-electronic artist · live loops · new single OUT NOW. Stream, tickets, and behind-the-scenes.",
    profession: "musician",
    accentColor: "#E879F9",
    fontId: "syne",
    seoTitle: "Nova Reyes — Music & tour (Encore skin)",
    seoDescription: "Streaming links, tour dates, and merch — Encore skin demo.",
    themeColor: "#1a0a2e",
    blocks: [
      b("banner", {
        title: "New single — Midnight Relay",
        message: "Out on all platforms. Limited vinyl drop Friday.",
        url: "https://open.spotify.com",
        buttonLabel: "Listen now",
        style: "accent",
      }),
      b("image", {
        url: u(PHOTOS.concertStage, 1200),
        alt: "Musician performing under stage lights",
        caption: "Live at Red Rocks — photo by Ana Ruiz",
        radius: "xl",
      }),
      b("music", { url: "https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT" }),
      b("buttonGroup", {
        title: "Stream & save",
        variant: "fill",
        size: "lg",
        layout: "stack",
        items: [
          { label: "Spotify", url: "https://open.spotify.com" },
          { label: "Apple Music", url: "https://music.apple.com" },
        ],
      }),
      b("linkGroup", {
        title: "On tour",
        items: [
          { platform: "custom", title: "Ticketmaster — US tour", url: "https://ticketmaster.com" },
          { platform: "custom", title: "VIP meet & greet", url: "https://example.com/vip" },
          { platform: "custom", title: "Merch store", url: "https://shop.example.com" },
        ],
      }),
      b("video", {
        url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        title: "Midnight Relay — official video",
      }),
      b("gallery", {
        title: "Live shots",
        columns: 3,
        items: [
          { imageUrl: u(PHOTOS.concertStage, 500), title: "Denver" },
          { imageUrl: u(PHOTOS.studioMic, 500), title: "Studio" },
          { imageUrl: u(PHOTOS.vinyl, 500), title: "Vinyl press" },
        ],
      }),
      b("social", {
        items: [
          { platform: "instagram", url: "https://instagram.com" },
          { platform: "tiktok", url: "https://tiktok.com" },
          { platform: "youtube", url: "https://youtube.com" },
          { platform: "twitter", url: "https://x.com" },
        ],
      }),
    ],
  },
  {
    username: "rounds",
    skinId: "skin.rounds",
    displayName: "Dr. Amara Okonkwo",
    bio: "Board-certified family medicine · same-week appointments · telehealth across California.",
    profession: "doctor",
    accentColor: "#2563EB",
    fontId: "dm-sans",
    seoTitle: "Dr. Amara Okonkwo — Family medicine (Rounds skin)",
    seoDescription: "Book visits, patient resources, and clinic info — Rounds skin demo.",
    themeColor: "#EFF6FF",
    blocks: [
      b("button", {
        label: "Book an appointment",
        url: "https://calendly.com",
        variant: "fill",
        size: "lg",
      }),
      b("image", {
        url: u(PHOTOS.doctorClinic, 1000),
        alt: "Doctor with stethoscope in a bright clinic",
        caption: "Pacific Family Clinic — San Francisco",
        radius: "xl",
      }),
      b("calendar", {
        url: "https://calendly.com",
        title: "Schedule a visit",
        mode: "link",
      }),
      b("linkGroup", {
        title: "Patient resources",
        items: [
          { platform: "custom", title: "Patient portal login", url: "https://example.com/portal" },
          { platform: "custom", title: "Insurance & billing FAQ", url: "https://example.com/billing" },
          { platform: "custom", title: "Prescription refill form", url: "https://example.com/refill" },
        ],
      }),
      b("faq", {
        title: "Common questions",
        items: [
          {
            question: "Do you offer telehealth?",
            answer: "Yes — video visits are available for follow-ups and minor acute care.",
          },
          {
            question: "Which insurance plans do you accept?",
            answer: "We accept most PPO plans and Medicare. Call the clinic to verify your coverage.",
          },
        ],
      }),
      b("map", {
        address: "1 Dr Carlton B Goodlett Pl, San Francisco, CA 94102",
        label: "Clinic location",
        zoom: 15,
      }),
      b("contact", {
        title: "Non-urgent message",
        description: "For non-emergency questions — we reply within one business day.",
        collectName: true,
        collectPhone: true,
        buttonLabel: "Send message",
      }),
      b("social", {
        items: [{ platform: "linkedin", url: "https://linkedin.com" }],
      }),
    ],
  },
  {
    username: "lens",
    skinId: "skin.lens",
    displayName: "Marcus Hale",
    bio: "Documentary & portrait photographer — available for editorial, weddings, and annual reports worldwide.",
    profession: "photographer",
    accentColor: "#F59E0B",
    fontId: "dm-sans",
    seoTitle: "Marcus Hale — Photography (Lens skin)",
    seoDescription: "Portfolio, prints, and booking — Lens skin demo on Cladly.",
    themeColor: "#0c0a09",
    blocks: [
      b("text", { content: "Contact sheet", style: "subheading", align: "left" }),
      b("gallery", {
        columns: 2,
        items: [
          { imageUrl: u(PHOTOS.portraitBW, 700), title: "Portrait — No. 12" },
          { imageUrl: u(PHOTOS.goldenHour, 700), title: "Alpine — dawn" },
          { imageUrl: u(PHOTOS.streetPhoto, 700), title: "Crosswalk — NYC" },
          { imageUrl: u(PHOTOS.forestMist, 700), title: "Mist — Oregon" },
        ],
      }),
      b("image", {
        url: u(PHOTOS.cameraLens, 1200),
        alt: "Camera lens close-up",
        caption: "Shot on Leica M11 — 35mm Summicron",
        radius: "none",
      }),
      b("button", {
        label: "Book a shoot",
        url: "https://calendly.com",
        variant: "fill",
        size: "lg",
      }),
      b("linkGroup", {
        title: "Prints & licensing",
        items: [
          { platform: "custom", title: "Fine art prints", url: "https://example.com/prints" },
          { platform: "custom", title: "Commercial licensing", url: "https://example.com/license" },
          { platform: "instagram", title: "Instagram", url: "https://instagram.com" },
        ],
      }),
      b("quote", {
        quote: "Light first. Pose second. Truth always.",
        author: "Marcus Hale",
        align: "left",
      }),
      b("social", {
        items: [
          { platform: "instagram", url: "https://instagram.com" },
          { platform: "custom", url: "https://500px.com" },
        ],
      }),
    ],
  },
  {
    username: "plate",
    skinId: "skin.plate",
    displayName: "Chef Lina Moreau",
    bio: "Executive chef · seasonal tasting menus · Le Cerise, Paris & pop-ups across Europe.",
    profession: "chef",
    accentColor: "#EA580C",
    fontId: "syne",
    seoTitle: "Chef Lina Moreau — Restaurant (Plate skin)",
    seoDescription: "Reservations, menu, and press — Plate skin demo.",
    themeColor: "#431407",
    blocks: [
      b("banner", {
        title: "Spring tasting menu",
        message: "Seven courses · wine pairing available · seats through June.",
        style: "accent",
      }),
      b("image", {
        url: u(PHOTOS.chefPlate, 1200),
        alt: "Fine dining dish with delicate plating",
        caption: "Langoustine, citrus beurre blanc, sorrel",
        radius: "md",
      }),
      b("buttonGroup", {
        title: "Reserve",
        variant: "fill",
        size: "lg",
        layout: "stack",
        items: [
          { label: "Book a table", url: "https://opentable.com" },
          { label: "Private dining inquiry", url: "mailto:events@example.com" },
        ],
      }),
      b("linkGroup", {
        title: "Menu & delivery",
        items: [
          { platform: "custom", title: "Download wine list", url: "https://example.com/wine" },
          { platform: "custom", title: "Order weekend brunch", url: "https://example.com/brunch" },
          { platform: "custom", title: "Gift cards", url: "https://example.com/gift" },
        ],
      }),
      b("gallery", {
        title: "From the kitchen",
        columns: 2,
        items: [
          { imageUrl: u(PHOTOS.kitchen, 600), title: "Pass" },
          { imageUrl: u(PHOTOS.ingredients, 600), title: "Market day" },
          { imageUrl: u(PHOTOS.restaurant, 600), title: "Dining room" },
          { imageUrl: u(PHOTOS.chefPlate, 600), title: "Dessert" },
        ],
      }),
      b("map", {
        address: "12 Rue de Rivoli, 75004 Paris, France",
        label: "Le Cerise",
        zoom: 16,
      }),
      b("social", {
        items: [
          { platform: "instagram", url: "https://instagram.com" },
          { platform: "custom", url: "https://yelp.com" },
        ],
      }),
    ],
  },
  {
    username: "brief",
    skinId: "skin.brief",
    displayName: "Whitfield & Associates",
    bio: "Business litigation · employment law · trusted counsel for growth-stage companies in Texas and New York.",
    profession: "lawyer",
    accentColor: "#475569",
    fontId: "dm-sans",
    seoTitle: "Whitfield & Associates — Law firm (Brief skin)",
    seoDescription: "Practice areas, consultation booking, and resources — Brief skin demo.",
    themeColor: "#F8F6F1",
    blocks: [
      b("text", { content: "Counsel you can brief", style: "heading", align: "left" }),
      b("button", {
        label: "Schedule consultation",
        url: "https://calendly.com",
        variant: "fill",
        size: "lg",
      }),
      b("image", {
        url: u(PHOTOS.lawLibrary, 1000),
        alt: "Law library with leather books",
        caption: "Founded 1998 — Austin & Manhattan offices",
        radius: "none",
      }),
      b("linkGroup", {
        title: "Practice areas",
        items: [
          { platform: "custom", title: "Commercial litigation", url: "https://example.com/litigation" },
          { platform: "custom", title: "Employment & HR counsel", url: "https://example.com/employment" },
          { platform: "custom", title: "Startup general counsel", url: "https://example.com/startups" },
        ],
      }),
      b("stats", {
        title: "Firm credentials",
        items: [
          { value: "$2B+", label: "Recovered" },
          { value: "40+", label: "Attorneys" },
          { value: "25yr", label: "Experience" },
        ],
      }),
      b("faq", {
        title: "Client FAQ",
        items: [
          {
            question: "Do you offer flat-fee packages for startups?",
            answer: "Yes — we offer monthly GC retainers and fixed-fee formation packages.",
          },
          {
            question: "How do I prepare for a consultation?",
            answer: "Bring relevant contracts, timelines, and any prior correspondence.",
          },
        ],
      }),
      b("download", {
        title: "Firm credentials (PDF)",
        description: "Representative matters and attorney biographies.",
        fileUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
        buttonLabel: "Download",
      }),
      b("contact", {
        title: "Secure intake",
        description: "Confidential — a partner will respond within 24 hours.",
        collectName: true,
        collectPhone: true,
        buttonLabel: "Submit intake",
      }),
    ],
  },
  {
    username: "form",
    skinId: "skin.form",
    displayName: "Coach Riley Park",
    bio: "Strength & conditioning coach · online programs · in-person sessions in Austin, TX.",
    profession: "personal-trainer",
    accentColor: "#84CC16",
    fontId: "syne",
    seoTitle: "Coach Riley Park — Fitness (Form skin)",
    seoDescription: "Programs, booking, and transformations — Form skin demo.",
    themeColor: "#14532D",
    blocks: [
      b("banner", {
        title: "12-week hybrid program",
        message: "Enrollment open — starts the first Monday of each month.",
        url: "https://example.com/program",
        buttonLabel: "Join waitlist",
        style: "accent",
      }),
      b("image", {
        url: u(PHOTOS.gymWorkout, 1200),
        alt: "Athlete training with kettlebells",
        caption: "Hybrid strength — 3 days gym, 2 days home",
        radius: "xl",
      }),
      b("stats", {
        title: "Client results",
        items: [
          { value: "500+", label: "Clients coached" },
          { value: "-18lb", label: "Avg. fat loss" },
          { value: "4.9★", label: "Rating" },
        ],
      }),
      b("buttonGroup", {
        title: "Start today",
        variant: "fill",
        size: "lg",
        layout: "grid",
        items: [
          { label: "Book intro call", url: "https://calendly.com" },
          { label: "Shop programs", url: "https://example.com/shop" },
        ],
      }),
      b("product", {
        title: "Hybrid Strength — 12 weeks",
        description: "Custom macros, form checks, and weekly video check-ins.",
        imageUrl: u(PHOTOS.productShot, 400),
        price: "149",
        currency: "USD",
        buyUrl: "https://example.com/buy",
        buttonLabel: "Enroll",
      }),
      b("gallery", {
        title: "Transformations",
        columns: 2,
        items: [
          { imageUrl: u(PHOTOS.runningTrack, 600), title: "Sprint block" },
          { imageUrl: u(PHOTOS.yoga, 600), title: "Mobility day" },
        ],
      }),
      b("countdown", {
        title: "Next cohort starts in",
        targetDate: futureIso(21),
        showLabels: true,
      }),
      b("social", {
        items: [
          { platform: "instagram", url: "https://instagram.com" },
          { platform: "youtube", url: "https://youtube.com" },
          { platform: "tiktok", url: "https://tiktok.com" },
        ],
      }),
    ],
  },
  {
    username: "chalk",
    skinId: "skin.chalk",
    displayName: "Prof. Daniel Wu",
    bio: "Associate professor of computer science · MIT · courses, papers, and office hours.",
    profession: "professor",
    accentColor: "#38BDF8",
    fontId: "dm-sans",
    seoTitle: "Prof. Daniel Wu — Educator (Chalk skin)",
    seoDescription: "Syllabus, publications, and office hours — Chalk skin demo.",
    themeColor: "#0F172A",
    blocks: [
      b("text", { content: "Fall 2026 — CS 6.824", style: "heading", align: "left" }),
      b("image", {
        url: u(PHOTOS.classroom, 1000),
        alt: "Professor teaching in a lecture hall",
        caption: "Distributed systems — lectures Mon/Wed 2:30pm",
        radius: "md",
      }),
      b("linkGroup", {
        title: "Course materials",
        items: [
          { platform: "custom", title: "Syllabus (PDF)", url: "https://example.com/syllabus" },
          { platform: "custom", title: "Problem sets", url: "https://example.com/psets" },
          { platform: "custom", title: "Recorded lectures", url: "https://youtube.com" },
        ],
      }),
      b("calendar", {
        url: "https://calendly.com",
        title: "Office hours",
        mode: "link",
      }),
      b("faq", {
        title: "Student FAQ",
        items: [
          {
            question: "Can I audit the course?",
            answer: "Yes with instructor approval — complete the audit form on the course site.",
          },
          {
            question: "Are labs graded?",
            answer: "Labs are pass/fail and worth 20% of your final grade.",
          },
        ],
      }),
      b("quote", {
        quote: "Teach systems thinking — the APIs will change.",
        author: "Prof. Daniel Wu",
        align: "left",
      }),
      b("newsletter", {
        title: "Research list",
        description: "Occasional notes on distributed systems and PL research.",
        buttonLabel: "Subscribe",
      }),
      b("social", {
        items: [
          { platform: "linkedin", url: "https://linkedin.com" },
          { platform: "custom", url: "https://scholar.google.com" },
        ],
      }),
    ],
  },
  {
    username: "stage",
    skinId: "skin.stage",
    displayName: "ZAYN // LIVE",
    bio: "Creator · streams Tue/Fri · brand deals · latest drop linked below.",
    profession: "creator",
    accentColor: "#D946EF",
    fontId: "syne",
    seoTitle: "ZAYN — Creator hub (Stage skin)",
    seoDescription: "Streams, merch, and collabs — Stage skin demo.",
    themeColor: "#2E1065",
    blocks: [
      b("banner", {
        title: "LIVE TONIGHT 8PM ET",
        message: "Season 3 finale watch party + giveaway",
        url: "https://twitch.tv",
        buttonLabel: "Watch live",
        style: "accent",
      }),
      b("image", {
        url: u(PHOTOS.creatorNeon, 1200),
        alt: "Neon-lit creator setup with microphone",
        caption: "Stream setup tour on YouTube",
        radius: "xl",
      }),
      b("buttonGroup", {
        title: "Main links",
        variant: "fill",
        size: "lg",
        layout: "stack",
        items: [
          { label: "Subscribe on YouTube", url: "https://youtube.com" },
          { label: "Join Discord", url: "https://discord.com" },
          { label: "Shop the drop", url: "https://shop.example.com" },
        ],
      }),
      b("linkGroup", {
        title: "Collabs & press",
        items: [
          { platform: "custom", title: "Media kit", url: "https://example.com/kit" },
          { platform: "custom", title: "Brand inquiries", url: "mailto:brand@example.com" },
          { platform: "twitter", title: "Twitter / X", url: "https://x.com" },
        ],
      }),
      b("video", {
        url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        title: "Highlight reel",
      }),
      b("stats", {
        title: "Community",
        items: [
          { value: "1.2M", label: "Subscribers" },
          { value: "48K", label: "Discord" },
          { value: "200+", label: "Streams" },
        ],
      }),
      b("social", {
        items: [
          { platform: "youtube", url: "https://youtube.com" },
          { platform: "tiktok", url: "https://tiktok.com" },
          { platform: "instagram", url: "https://instagram.com" },
          { platform: "twitter", url: "https://x.com" },
        ],
      }),
    ],
  },
  {
    username: "ledger",
    skinId: "skin.ledger",
    displayName: "Harper Capital Advisors",
    bio: "Fee-only financial planning · CFP® professionals · remote-first, serving clients nationwide.",
    profession: "financial-advisor",
    accentColor: "#14B8A6",
    fontId: "jetbrains-mono",
    seoTitle: "Harper Capital — Financial planning (Ledger skin)",
    seoDescription: "Services, disclosures, and booking — Ledger skin demo.",
    themeColor: "#ECFDF5",
    blocks: [
      b("text", { content: "Balance sheet for your goals", style: "heading", align: "left" }),
      b("button", {
        label: "Book discovery call",
        url: "https://calendly.com",
        variant: "fill",
        size: "lg",
      }),
      b("image", {
        url: u(PHOTOS.financeChart, 1000),
        alt: "Financial charts and analytics on screen",
        caption: "Quarterly planning review — sample dashboard",
        radius: "none",
      }),
      b("linkGroup", {
        title: "Services",
        items: [
          { platform: "custom", title: "Retirement planning", url: "https://example.com/retirement" },
          { platform: "custom", title: "Equity compensation", url: "https://example.com/equity" },
          { platform: "custom", title: "Tax-aware investing", url: "https://example.com/investing" },
        ],
      }),
      b("stats", {
        title: "Firm metrics",
        items: [
          { value: "$840M", label: "Assets advised" },
          { value: "320", label: "Households" },
          { value: "12", label: "CFP® pros" },
        ],
      }),
      b("download", {
        title: "Form ADV Part 2 (PDF)",
        description: "Regulatory disclosures and fee schedule.",
        fileUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
        buttonLabel: "Download",
      }),
      b("faq", {
        title: "Disclosures FAQ",
        items: [
          {
            question: "Are you fiduciaries?",
            answer: "Yes — we operate under a fee-only fiduciary standard for all planning clients.",
          },
          {
            question: "What is the minimum asset level?",
            answer: "We work with households starting at $250k investable assets or equivalent complexity.",
          },
        ],
      }),
      b("contact", {
        title: "Secure message",
        description: "Existing clients — send a non-trade message here.",
        collectName: true,
        collectPhone: false,
        buttonLabel: "Send",
      }),
    ],
  },
  {
    username: "blueprint",
    skinId: "skin.blueprint",
    displayName: "Studio Calder",
    bio: "Architecture & interior design · residential and civic work · licensed in CA, NY, and WA.",
    profession: "architect",
    accentColor: "#7DD3FC",
    fontId: "jetbrains-mono",
    seoTitle: "Studio Calder — Architecture (Blueprint skin)",
    seoDescription: "Projects, process, and consultation — Blueprint skin demo.",
    themeColor: "#10366B",
    blocks: [
      b("text", { content: "Schedule of openings", style: "subheading", align: "left" }),
      b("image", {
        url: u(PHOTOS.architectureModern, 1200),
        alt: "Modern glass building against blue sky",
        caption: "Riverside Pavilion — Portland, OR · 2024",
        radius: "none",
      }),
      b("gallery", {
        title: "Drawing set excerpts",
        columns: 2,
        items: [
          { imageUrl: u(PHOTOS.blueprint, 600), title: "Floor plan — Level 2" },
          { imageUrl: u(PHOTOS.interiorArch, 600), title: "Interior elevation" },
          { imageUrl: u(PHOTOS.skyscraper, 600), title: "Tower study" },
          { imageUrl: u(PHOTOS.architectureModern, 600), title: "Facade detail" },
        ],
      }),
      b("linkGroup", {
        title: "Project index",
        items: [
          { platform: "custom", title: "Riverside Pavilion", url: "https://example.com/riverside" },
          { platform: "custom", title: "Courtyard House", url: "https://example.com/courtyard" },
          { platform: "custom", title: "Process journal", url: "https://example.com/journal" },
        ],
      }),
      b("button", {
        label: "Request consultation",
        url: "https://calendly.com",
        variant: "outline",
        size: "lg",
      }),
      b("map", {
        address: "1000 4th Ave, Seattle, WA 98154",
        label: "Studio office",
        zoom: 14,
      }),
      b("quote", {
        quote: "Draw slow. Build for climate. Detail for humans.",
        author: "Studio Calder",
        align: "left",
      }),
      b("social", {
        items: [
          { platform: "instagram", url: "https://instagram.com" },
          { platform: "linkedin", url: "https://linkedin.com" },
        ],
      }),
    ],
  },
  {
    username: "verse",
    skinId: "skin.verse",
    displayName: "Isabel Thorn",
    bio: "Essayist & novelist · newsletter · essays on memory, place, and slow living.",
    profession: "author",
    accentColor: "#B45309",
    fontId: "dm-sans",
    seoTitle: "Isabel Thorn — Writer (Verse skin)",
    seoDescription: "Books, essays, and newsletter — Verse skin demo.",
    themeColor: "#FAF6EE",
    blocks: [
      b("text", { content: "Chapters", style: "heading", align: "center" }),
      b("image", {
        url: u(PHOTOS.writerDesk, 1000),
        alt: "Writer desk with notebook and coffee",
        caption: "From the notebook — winter essays",
        radius: "md",
      }),
      b("button", {
        label: "Read the newsletter",
        url: "https://example.com/newsletter",
        variant: "fill",
        size: "lg",
      }),
      b("linkGroup", {
        title: "Reading list",
        items: [
          { platform: "custom", title: "The Weight of Rivers — novel", url: "https://example.com/book" },
          { platform: "custom", title: "Essays archive", url: "https://example.com/essays" },
          { platform: "custom", title: "Podcast interviews", url: "https://example.com/podcast" },
        ],
      }),
      b("quote", {
        quote: "We remember in sentences before we remember in pictures.",
        author: "Isabel Thorn",
        role: "Author of The Weight of Rivers",
        align: "center",
      }),
      b("newsletter", {
        title: "Field notes",
        description: "Monthly essays — free, no ads.",
        buttonLabel: "Subscribe",
      }),
      b("product", {
        title: "The Weight of Rivers",
        description: "Hardcover · signed copies available",
        imageUrl: u(PHOTOS.books, 400),
        price: "28",
        currency: "USD",
        buyUrl: "https://example.com/buy-book",
        buttonLabel: "Order",
      }),
      b("social", {
        items: [
          { platform: "twitter", url: "https://x.com" },
          { platform: "instagram", url: "https://instagram.com" },
          { platform: "custom", url: "https://goodreads.com" },
        ],
      }),
    ],
  },
];

function demoBannerForSkin(skinId: string): DemoBlockSpec {
  const skin = getSkinMeta(skinId);
  return b("banner", {
    title: `${skin.name} skin · live demo`,
    message: `${skin.tagline} Explore this sample business page on Cladly.`,
    url: "https://cladly.com/signup",
    buttonLabel: "Create your page",
    style: "neutral",
  });
}

function demoDisplayName(username: string, skinId: string): string {
  if (username === "cladly" || skinId === DEFAULT_SKIN_ID) {
    return "Cladly";
  }
  return `${getSkinMeta(skinId).name} Skin`;
}

function cladlyExploreLinks(
  skinDemos: Array<{ username: string; skinId: string }>,
): DemoBlockSpec {
  return b("linkGroup", {
    title: "Explore all skin demos",
    description: "One published business page per Cladly skin — tap to compare layout and typography.",
    items: skinDemos.map((demo) => ({
      platform: "custom" as const,
      title: demoDisplayName(demo.username, demo.skinId),
      url: `https://cladly.bio/${demo.username}`,
    })),
  });
}

function enrichDemoSpec(
  spec: Omit<DemoProfileSpec, "profileType" | "seoKeywords"> & {
    profileType?: ProfileType;
    seoKeywords?: string;
  },
  options?: { skipBanner?: boolean },
): DemoProfileSpec {
  const brand = BUSINESS_BRAND[spec.username];
  const skin = getSkinMeta(spec.skinId);

  const displayName = demoDisplayName(spec.username, spec.skinId);
  const bio = brand?.bio ?? spec.bio;
  const seoTitle = brand?.seoTitle ?? spec.seoTitle;
  const seoDescription = brand?.seoDescription ?? spec.seoDescription;
  const seoKeywords =
    brand?.seoKeywords ??
    spec.seoKeywords ??
    `${skin.name.toLowerCase()} skin, cladly demo, link in bio, ${spec.username}`;

  const blocks =
    options?.skipBanner || spec.blocks[0]?.type === "banner"
      ? spec.blocks
      : [demoBannerForSkin(spec.skinId), ...spec.blocks];

  return {
    ...spec,
    profileType: "business",
    displayName,
    bio,
    profession: null,
    seoTitle,
    seoDescription,
    seoKeywords,
    blocks,
  };
}

function buildCladlySpec(
  skinDemos: Array<{ username: string; skinId: string; blocks: DemoBlockSpec[] }>,
): DemoProfileSpec {
  const exploreIndex = CLADLY_RAW.blocks.findIndex(
    (block) => block.type === "linkGroup" && block.config.title === "Explore demos",
  );

  const blocks = [...CLADLY_RAW.blocks];
  if (exploreIndex >= 0) {
    blocks[exploreIndex] = cladlyExploreLinks(skinDemos);
  }

  return enrichDemoSpec(
    {
      ...CLADLY_RAW,
      blocks,
    },
    { skipBanner: true },
  );
}

const SKIN_DEMOS = SKIN_DEMO_CONTENT.map((spec) => enrichDemoSpec(spec));
export const CLADLY = buildCladlySpec(SKIN_DEMOS);

export const DEMO_PROFILE_SPECS: DemoProfileSpec[] = [CLADLY, ...SKIN_DEMOS];

export const DEMO_USERNAMES = DEMO_PROFILE_SPECS.map((spec) => spec.username);

/** Ensures every live skin has a demo profile. */
export function assertDemoCoverage() {
  const demoSkinIds = new Set(DEMO_PROFILE_SPECS.map((spec) => spec.skinId));
  const missing = SKINS.filter((skin) => !skin.comingSoon && !demoSkinIds.has(skin.id));

  if (missing.length > 0) {
    throw new Error(
      `Missing demo profiles for skins: ${missing.map((skin) => skin.id).join(", ")}`,
    );
  }
}

assertDemoCoverage();
