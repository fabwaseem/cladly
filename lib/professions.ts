/** Preset profession slugs — used for skin matching and profile storage. */

export const PROFESSION_GROUP_LABELS = {
  "creative-media": "Creative & media",
  business: "Business & marketing",
  technology: "Technology & design",
  health: "Health & wellness",
  education: "Education & science",
  "legal-finance": "Legal & finance",
  food: "Food & hospitality",
  "real-estate": "Real estate & property",
  fitness: "Sports & fitness",
  beauty: "Beauty & fashion",
  events: "Events & travel",
  trades: "Architecture & trades",
  other: "Other",
} as const;

export type ProfessionGroupId = keyof typeof PROFESSION_GROUP_LABELS;

export type ProfessionOption = {
  id: string;
  label: string;
  group: ProfessionGroupId;
  /** Matches `SkinMeta.profession` for skin suggestions. */
  skinProfession: string | null;
};

export const PROFESSION_OPTIONS = [
  // Creative & media
  { id: "creator", label: "Creator", group: "creative-media", skinProfession: "Creators" },
  { id: "content-creator", label: "Content creator", group: "creative-media", skinProfession: "Creators" },
  { id: "influencer", label: "Influencer", group: "creative-media", skinProfession: "Creators" },
  { id: "blogger", label: "Blogger", group: "creative-media", skinProfession: "Creators" },
  { id: "streamer", label: "Streamer / gamer", group: "creative-media", skinProfession: "Creators" },
  { id: "podcaster", label: "Podcaster", group: "creative-media", skinProfession: "Creators" },
  { id: "youtuber", label: "YouTuber", group: "creative-media", skinProfession: "Creators" },
  { id: "artist", label: "Artist", group: "creative-media", skinProfession: null },
  { id: "illustrator", label: "Illustrator", group: "creative-media", skinProfession: null },
  { id: "animator", label: "Animator", group: "creative-media", skinProfession: null },
  { id: "filmmaker", label: "Filmmaker", group: "creative-media", skinProfession: null },
  { id: "video-editor", label: "Video editor", group: "creative-media", skinProfession: null },
  { id: "photographer", label: "Photographer", group: "creative-media", skinProfession: "Photographers" },
  { id: "videographer", label: "Videographer", group: "creative-media", skinProfession: "Photographers" },
  { id: "musician", label: "Musician", group: "creative-media", skinProfession: "Musicians" },
  { id: "singer", label: "Singer", group: "creative-media", skinProfession: "Musicians" },
  { id: "dj", label: "DJ", group: "creative-media", skinProfession: "Musicians" },
  { id: "music-producer", label: "Music producer", group: "creative-media", skinProfession: "Musicians" },
  { id: "writer", label: "Writer", group: "creative-media", skinProfession: "Writers" },
  { id: "author", label: "Author", group: "creative-media", skinProfession: "Writers" },
  { id: "journalist", label: "Journalist", group: "creative-media", skinProfession: "Writers" },
  { id: "comedian", label: "Comedian", group: "creative-media", skinProfession: "Creators" },
  { id: "actor", label: "Actor / performer", group: "creative-media", skinProfession: "Creators" },
  { id: "model", label: "Model", group: "creative-media", skinProfession: null },
  { id: "voice-actor", label: "Voice actor", group: "creative-media", skinProfession: null },

  // Business & marketing
  { id: "entrepreneur", label: "Entrepreneur", group: "business", skinProfession: null },
  { id: "small-business-owner", label: "Small business owner", group: "business", skinProfession: null },
  { id: "freelancer", label: "Freelancer", group: "business", skinProfession: null },
  { id: "consultant", label: "Consultant", group: "business", skinProfession: null },
  { id: "marketer", label: "Marketer", group: "business", skinProfession: null },
  { id: "social-media-manager", label: "Social media manager", group: "business", skinProfession: null },
  { id: "public-relations", label: "Public relations", group: "business", skinProfession: null },
  { id: "sales-professional", label: "Sales professional", group: "business", skinProfession: null },
  { id: "product-manager", label: "Product manager", group: "business", skinProfession: null },
  { id: "nonprofit", label: "Nonprofit / charity", group: "business", skinProfession: null },
  { id: "public-speaker", label: "Public speaker", group: "business", skinProfession: null },

  // Technology & design
  { id: "developer", label: "Developer", group: "technology", skinProfession: "Developers" },
  { id: "engineer", label: "Engineer", group: "technology", skinProfession: "Developers" },
  { id: "data-scientist", label: "Data scientist", group: "technology", skinProfession: "Developers" },
  { id: "designer", label: "Designer", group: "technology", skinProfession: "Designers" },
  { id: "ui-ux-designer", label: "UI / UX designer", group: "technology", skinProfession: "Designers" },
  { id: "graphic-designer", label: "Graphic designer", group: "technology", skinProfession: "Designers" },
  { id: "web-designer", label: "Web designer", group: "technology", skinProfession: "Designers" },
  { id: "product-designer", label: "Product designer", group: "technology", skinProfession: "Designers" },

  // Health & wellness
  { id: "doctor", label: "Doctor", group: "health", skinProfession: "Doctors" },
  { id: "nurse", label: "Nurse", group: "health", skinProfession: "Doctors" },
  { id: "dentist", label: "Dentist", group: "health", skinProfession: "Doctors" },
  { id: "therapist", label: "Therapist", group: "health", skinProfession: "Doctors" },
  { id: "psychologist", label: "Psychologist", group: "health", skinProfession: "Doctors" },
  { id: "nutritionist", label: "Nutritionist", group: "health", skinProfession: null },
  { id: "pharmacist", label: "Pharmacist", group: "health", skinProfession: "Doctors" },
  { id: "veterinarian", label: "Veterinarian", group: "health", skinProfession: null },

  // Education & science
  { id: "educator", label: "Educator", group: "education", skinProfession: "Educators" },
  { id: "teacher", label: "Teacher", group: "education", skinProfession: "Educators" },
  { id: "professor", label: "Professor", group: "education", skinProfession: "Educators" },
  { id: "tutor", label: "Tutor", group: "education", skinProfession: "Educators" },
  { id: "life-coach", label: "Life coach", group: "education", skinProfession: null },
  { id: "career-coach", label: "Career coach", group: "education", skinProfession: null },
  { id: "researcher", label: "Researcher", group: "education", skinProfession: null },
  { id: "scientist", label: "Scientist", group: "education", skinProfession: null },
  { id: "student", label: "Student", group: "education", skinProfession: null },

  // Legal & finance
  { id: "lawyer", label: "Lawyer", group: "legal-finance", skinProfession: "Lawyers" },
  { id: "paralegal", label: "Paralegal", group: "legal-finance", skinProfession: "Lawyers" },
  { id: "finance", label: "Finance professional", group: "legal-finance", skinProfession: "Finance" },
  { id: "accountant", label: "Accountant", group: "legal-finance", skinProfession: "Finance" },
  { id: "financial-advisor", label: "Financial advisor", group: "legal-finance", skinProfession: "Finance" },
  { id: "insurance-agent", label: "Insurance agent", group: "legal-finance", skinProfession: "Finance" },

  // Food & hospitality
  { id: "chef", label: "Chef", group: "food", skinProfession: "Chefs" },
  { id: "restaurateur", label: "Restaurateur", group: "food", skinProfession: "Chefs" },
  { id: "barista", label: "Barista", group: "food", skinProfession: null },
  { id: "bartender", label: "Bartender", group: "food", skinProfession: null },
  { id: "caterer", label: "Caterer", group: "food", skinProfession: null },

  // Real estate & property
  { id: "real-estate-agent", label: "Real estate agent", group: "real-estate", skinProfession: null },
  { id: "realtor", label: "Realtor", group: "real-estate", skinProfession: null },
  { id: "property-manager", label: "Property manager", group: "real-estate", skinProfession: null },

  // Sports & fitness
  { id: "fitness-coach", label: "Fitness coach", group: "fitness", skinProfession: "Fitness coaches" },
  { id: "personal-trainer", label: "Personal trainer", group: "fitness", skinProfession: "Fitness coaches" },
  { id: "yoga-instructor", label: "Yoga instructor", group: "fitness", skinProfession: "Fitness coaches" },
  { id: "athlete", label: "Athlete", group: "fitness", skinProfession: "Fitness coaches" },
  { id: "sports-coach", label: "Sports coach", group: "fitness", skinProfession: "Fitness coaches" },

  // Beauty & fashion
  { id: "makeup-artist", label: "Makeup artist", group: "beauty", skinProfession: null },
  { id: "hairstylist", label: "Hairstylist", group: "beauty", skinProfession: null },
  { id: "fashion-designer", label: "Fashion designer", group: "beauty", skinProfession: "Designers" },
  { id: "esthetician", label: "Esthetician", group: "beauty", skinProfession: null },
  { id: "nail-technician", label: "Nail technician", group: "beauty", skinProfession: null },

  // Events & travel
  { id: "event-planner", label: "Event planner", group: "events", skinProfession: null },
  { id: "wedding-planner", label: "Wedding planner", group: "events", skinProfession: null },
  { id: "travel-blogger", label: "Travel blogger", group: "events", skinProfession: null },
  { id: "travel-agent", label: "Travel agent", group: "events", skinProfession: null },
  { id: "hotel-hospitality", label: "Hotel & hospitality", group: "events", skinProfession: null },

  // Architecture & trades
  { id: "architect", label: "Architect", group: "trades", skinProfession: "Architects" },
  { id: "interior-designer", label: "Interior designer", group: "trades", skinProfession: "Architects" },
  { id: "contractor", label: "Contractor", group: "trades", skinProfession: null },
  { id: "electrician", label: "Electrician", group: "trades", skinProfession: null },
  { id: "florist", label: "Florist", group: "trades", skinProfession: null },

  // Other
  { id: "other", label: "Other", group: "other", skinProfession: null },
] as const satisfies readonly ProfessionOption[];

export type ProfessionId = (typeof PROFESSION_OPTIONS)[number]["id"];

export const PROFESSION_IDS = PROFESSION_OPTIONS.map(
  (option) => option.id,
) as ProfessionId[];

export const OTHER_PROFESSION_ID = "other" as const;

const PROFESSION_MAP = Object.fromEntries(
  PROFESSION_OPTIONS.map((option) => [option.id, option]),
) as Record<ProfessionId, (typeof PROFESSION_OPTIONS)[number]>;

const GROUP_ORDER = Object.keys(
  PROFESSION_GROUP_LABELS,
) as ProfessionGroupId[];

export function getGroupedProfessionOptions(): {
  id: ProfessionGroupId;
  label: string;
  options: (typeof PROFESSION_OPTIONS)[number][];
}[] {
  return GROUP_ORDER.map((groupId) => ({
    id: groupId,
    label: PROFESSION_GROUP_LABELS[groupId],
    options: PROFESSION_OPTIONS.filter((option) => option.group === groupId),
  })).filter((group) => group.options.length > 0);
}

export function isValidProfessionId(value: string): value is ProfessionId {
  return value in PROFESSION_MAP;
}

export function getProfessionOption(
  profession: string | null | undefined,
): (typeof PROFESSION_OPTIONS)[number] | null {
  if (!profession || !isValidProfessionId(profession)) return null;
  return PROFESSION_MAP[profession];
}

/** Human-readable label for dashboards and settings. */
export function getProfessionLabel(
  profession: string | null | undefined,
  professionOther: string | null | undefined,
): string | null {
  if (!profession) return null;
  if (profession === OTHER_PROFESSION_ID) {
    return professionOther?.trim() || "Other";
  }
  return getProfessionOption(profession)?.label ?? profession;
}

/** Skin registry `profession` string for matching recommended skins. */
export function getSkinProfessionMatch(
  profession: string | null | undefined,
): string | null {
  if (!profession || profession === OTHER_PROFESSION_ID) return null;
  return getProfessionOption(profession)?.skinProfession ?? null;
}
