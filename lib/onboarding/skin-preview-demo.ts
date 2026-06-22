import type { BlockData } from "@/lib/blocks/types";
import { bioLinksFromBlocks } from "@/lib/blocks/derive";
import type { BioProfile } from "@/lib/skins/types";

const AVATAR_URL =
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80&auto=format&fit=crop";

/** Shared blocks — identical across every skin picker preview. */
const ONBOARDING_SKIN_PREVIEW_BLOCKS: BlockData[] = [
  {
    id: "onboarding-preview-social",
    type: "social",
    config: {
      items: [
        { platform: "instagram", url: "https://instagram.com/alex" },
        { platform: "tiktok", url: "https://tiktok.com/@alex" },
        { platform: "youtube", url: "https://youtube.com/@alexmorgan" },
      ],
    },
  },
  {
    id: "onboarding-preview-links",
    type: "linkGroup",
    config: {
      title: "Links",
      items: [
        {
          platform: "custom",
          title: "Shop my presets",
          url: "https://cladly.com",
        },
        {
          platform: "custom",
          title: "Latest project",
          url: "https://cladly.com",
        },
        {
          platform: "custom",
          title: "Book a call",
          url: "https://cladly.com",
        },
      ],
    },
  },
];

const ONBOARDING_SKIN_PREVIEW_LINKS = bioLinksFromBlocks(
  ONBOARDING_SKIN_PREVIEW_BLOCKS,
);

export function createOnboardingSkinPreviewProfile(skinId: string): BioProfile {
  return {
    username: "alex",
    displayName: "Alex Morgan",
    bio: "Creator · Designer · Building things on the internet",
    avatarUrl: AVATAR_URL,
    skinId,
    hideBranding: true,
    skinCustomization: null,
    blocks: ONBOARDING_SKIN_PREVIEW_BLOCKS,
    links: ONBOARDING_SKIN_PREVIEW_LINKS,
    preview: true,
  };
}
