import type { SkinMeta } from "@/lib/skins/types";

export const DEFAULT_SKIN_ID = "skin.base";

/**
 * Skin metadata registry. To add a skin:
 * 1. Add its meta here.
 * 2. Add its server component in `components/skins/registry.tsx`.
 */
export const SKINS: SkinMeta[] = [
  {
    id: DEFAULT_SKIN_ID,
    name: "Base",
    profession: "Everyone",
    tagline: "The Cladly house look.",
    description:
      "Warm canvas, layered cards, and indigo accents — the same tailored look as the Cladly app.",
    previewAccent: "from-indigo-500/25 to-orange-300/20",
  },
  {
    id: "skin.terminal",
    name: "Terminal",
    profession: "Developers",
    tagline: "A phosphor CRT for people who live in the shell.",
    description:
      "Dark window chrome, scanlines, monospace everything. Your links rendered like an `ls` straight out of your home directory.",
    previewAccent: "from-emerald-500/30 to-zinc-900/60",
  },
  {
    id: "skin.atelier",
    name: "Atelier",
    profession: "Designers",
    tagline: "An editorial index with hairline rules and big type.",
    description:
      "Paper canvas, oversized display headings, and a numbered catalogue of links. Quiet, confident, gallery-grade.",
    previewAccent: "from-stone-300/60 to-amber-200/40",
  },
  {
    id: "skin.encore",
    name: "Encore",
    profession: "Musicians",
    tagline: "Stage lights, neon glow, glassy pill links.",
    description:
      "A deep dark stage with radial spotlights, a gradient-ring avatar, and frosted pill links that glow on hover.",
    previewAccent: "from-fuchsia-500/35 to-blue-600/30",
  },
  {
    id: "skin.rounds",
    name: "Rounds",
    profession: "Doctors",
    tagline: "Trust-first. Booking-ready.",
    description:
      "Clinical calm — soft blues, generous whitespace, and a booking link that always sits on top.",
    previewAccent: "from-blue-600/25 to-slate-200/30",
  },
  {
    id: "skin.lens",
    name: "Lens",
    profession: "Photographers",
    tagline: "Let the work fill the frame.",
    description:
      "Edge-to-edge imagery, darkroom blacks, and captions set like contact-sheet annotations.",
    previewAccent: "from-zinc-700/40 to-amber-300/25",
  },
  {
    id: "skin.plate",
    name: "Plate",
    profession: "Chefs",
    tagline: "Menus, bookings, and reviews.",
    description:
      "Warm tablecloth tones with menu-style serif listings — reservations and delivery links up front.",
    previewAccent: "from-orange-500/30 to-red-400/20",
  },
  {
    id: "skin.brief",
    name: "Brief",
    profession: "Lawyers",
    tagline: "Authority in a single link.",
    description:
      "Letterhead restraint — engraved serifs, hairline rules, and a consultation link that means business.",
    previewAccent: "from-slate-600/35 to-stone-300/25",
  },
  {
    id: "skin.form",
    name: "Form",
    profession: "Fitness coaches",
    tagline: "Programs, plans, and progress.",
    description:
      "High-energy gradients, bold condensed type, and program cards built for before-and-afters.",
    previewAccent: "from-lime-500/30 to-emerald-700/30",
  },
  {
    id: "skin.chalk",
    name: "Chalk",
    profession: "Educators",
    tagline: "Courses and office hours.",
    description:
      "Blackboard texture, chalk-line dividers, and a tidy syllabus of courses, papers, and office hours.",
    previewAccent: "from-sky-500/30 to-indigo-400/25",
  },
  {
    id: "skin.stage",
    name: "Stage",
    profession: "Creators",
    tagline: "Every drop, one destination.",
    description:
      "Streamer-grade neon, animated gradients, and oversized buttons made for hype links and drops.",
    previewAccent: "from-fuchsia-500/30 to-violet-700/30",
  },
  {
    id: "skin.ledger",
    name: "Ledger",
    profession: "Finance",
    tagline: "Numbers people, meet your link.",
    description:
      "Gridded paper, tabular figures, and a balance-sheet layout that reads precise at a glance.",
    previewAccent: "from-teal-600/30 to-slate-400/25",
  },
  {
    id: "skin.blueprint",
    name: "Blueprint",
    profession: "Architects",
    tagline: "Drafted, dimensioned, delivered.",
    description:
      "Cyanotype blues, drafting grids, and dimension-line dividers — your portfolio as a working drawing.",
    previewAccent: "from-blue-700/35 to-cyan-400/25",
  },
  {
    id: "skin.verse",
    name: "Verse",
    profession: "Writers",
    tagline: "Your words, beautifully bound.",
    description:
      "Book-page cream, classic serifs, and chaptered links — newsletter, essays, and the next reading.",
    previewAccent: "from-amber-200/50 to-rose-300/30",
  },
];

export function getSkinMeta(skinId: string): SkinMeta {
  return SKINS.find((skin) => skin.id === skinId) ?? SKINS[0];
}

/** Only live skins are selectable; coming-soon entries are meta-only. */
export function isValidSkinId(skinId: string): boolean {
  return SKINS.some((skin) => skin.id === skinId && !skin.comingSoon);
}

export function isSelectableSkinId(skinId: string): boolean {
  return isValidSkinId(skinId) || skinId.startsWith("custom.");
}
