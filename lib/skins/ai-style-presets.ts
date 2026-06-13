export type AiStylePreset = {
  id: string;
  name: string;
  prompt: string;
};

export const AI_STYLE_PRESETS: readonly AiStylePreset[] = [
  {
    id: "cyberpunk-musician",
    name: "Cyberpunk Musician",
    prompt: "Dark cyberpunk musician — neon purple and electric cyan dual accents on a near-black canvas, aurora gradient background blending cool violets into teal, pill-shaped link blocks, chromatic-aberration glow on headings, scanline texture overlay, monospace labels mixed with a bold display face, staggered expressive entrance motion",
  },
  {
    id: "saas-founder",
    name: "SaaS Founder",
    prompt: "Clean SaaS founder — indigo accent on a white canvas, centered header with avatar badge, slightly rounded blocks, solid background, zero glow, subtle card borders, generous line-height, professional and conversion-focused",
  },
  {
    id: "luxury-gold",
    name: "Luxury Gold",
    prompt: "Ultra-luxury editorial — gold and warm copper accents on an obsidian canvas, elegant serif display font at wide tracking, centered header, pill avatar with a glowing ring, soft radial glow behind hero name, slow parallax background, embossed divider lines, silk-like dark gradient",
  },
  {
    id: "editorial-portfolio",
    name: "Editorial Portfolio",
    prompt: "Warm editorial portfolio — cream paper canvas, serif display headings with generous tracking, sans-serif body, left-aligned header with a ruled underline, square blocks, asymmetric column layout, magazine-quality pull quotes, solid background, no glow, lots of whitespace",
  },
  {
    id: "film-photographer",
    name: "Film Photographer",
    prompt: "Moody film photographer — dark charcoal canvas, muted teal accent, authentic grain noise overlay, subtle vignette on the hero section, serif headings, rounded blocks, slow fade-in motion only, halftone dot dividers, cinematic wide-ratio feel, understated and tactile",
  },
  {
    id: "terminal-hacker",
    name: "Terminal Hacker",
    prompt: "Retro terminal hacker — black canvas, phosphor green accent, monospace font throughout, dot-matrix grid background, blinking cursor on the name heading, typing animation on subtitle, compact spacing, square zero-radius blocks, hairline borders, minimal motion — cursor blink only",
  },
  {
    id: "pastel-creator",
    name: "Pastel Creator",
    prompt: "Soft pastel creator — light blush canvas, desaturated rose and lilac accents, pill-shaped blocks, rounded sans-serif body, gentle dotted grid pattern background, circle avatar with soft shadow, subtle scale-up hover motion, airy section spacing, youthful and approachable",
  },
  {
    id: "stage-performer",
    name: "Stage Performer",
    prompt: "Live stage performer — deep black canvas, warm pink and amber neon dual accents, spotlight gradient radiating from center top, expressive staggered entrance motion, pill link blocks, circle avatar with animated pulse ring, condensed bold display font, high energy and theatrical",
  },
  {
    id: "clinical-trust",
    name: "Clinical Trust",
    prompt: "Medical clinical calm — light blue-white canvas, teal accent, clean sans-serif fonts, rounded blocks, compact section spacing, solid flat background, zero glow, thin dividers, left-aligned header, credential badges inline, trustworthy and accessible",
  },
  {
    id: "blueprint-dev",
    name: "Blueprint Dev",
    prompt: "Architect blueprint — dark cyanotype canvas, light cyan accent, fine drafting-paper grid background, square zero-radius blocks with hairline borders, monospace font for labels and data, sans-serif for headings, left-aligned header, annotation-style section labels, technical and precise",
  },
  {
    id: "vintage-warmth",
    name: "Vintage Warmth",
    prompt: "Retro vintage warmth — aged parchment canvas, a display font with swash alternates, muted terracotta and copper accents, relaxed generous spacing, subtle paper texture background, ornamental serif dividers, left-aligned header, nostalgic and handcrafted",
  },
  {
    id: "dark-moody",
    name: "Dark Moody",
    prompt: "Dark moody atmosphere — deep purple-black canvas, soft violet accent, bloom glow on headings, dark gradient background, rounded blocks, centered header, slow dissolve entrance motion, fog texture overlay, introspective and cinematic",
  },
  {
    id: "bold-impact",
    name: "Bold Impact",
    prompt: "Bold high-impact — near-black canvas, electric orange accent, ultra-condensed display font at heavy weight, uppercase headings with extreme letter-spacing, compact dense spacing, square blocks, diagonal divider between hero sections, expressive slide-in motion, motivational and sharp",
  },
  {
    id: "airy-minimal",
    name: "Airy Minimal",
    prompt: "Light airy minimal — off-white canvas, near-black ink, single muted accent, zero motion, square blocks with no border-radius, solid background, abundant whitespace, thin ruled section dividers, clean grotesque body font, no shadows, no glow, precision and restraint",
  },
  {
    id: "academic-formal",
    name: "Academic Formal",
    prompt: "Academic formal — warm ivory canvas, deep navy accent, serif display and body fonts, left-aligned header with institutional feel, square blocks, table-of-contents style section list, no glow, no motion, footnote-style social links, dignified and scholarly",
  },
  {
    id: "neon-nightclub",
    name: "Neon Nightclub",
    prompt: "Neon nightclub — pure black canvas, hot magenta and electric blue dual accents, animated gradient glow cycling on headings, pill blocks, color-bleed gradient background, circle avatar with neon ring, high-frequency expressive motion, scanline overlay, rave energy and visual excess",
  },
  {
    id: "forest-natural",
    name: "Forest Natural",
    prompt: "Natural forest calm — deep green canvas, sage and gold accents, soft ambient glow from below like filtered canopy light, rounded blocks, bark-like noise texture, serif display font, organic asymmetric spacing, grounded and restorative",
  },
  {
    id: "ocean-calm",
    name: "Ocean Calm",
    prompt: "Ocean calm — soft slate-blue canvas, deep seafoam accent, pearl secondary tone, relaxed section spacing, rounded blocks, layered gradient background mimicking horizon water, wave-shape section dividers, gentle float-up entrance motion, peaceful and refreshing",
  },
  {
    id: "sunset-warm",
    name: "Sunset Warm",
    prompt: "Sunset warm gradient — deep plum canvas, coral and amber dual accents, gradient background sweeping from deep purple through magenta to orange, expressive staggered motion, pill link blocks, warm glow halos on headings, golden hour photography mood",
  },
  {
    id: "monochrome-editor",
    name: "Monochrome Editor",
    prompt: "Monochrome editorial — black and white only, no accent color, split two-column header, square blocks, hairline borders, no motion, no glow, no shadow, typographic hierarchy using only size and weight, editorial and focused",
  },
  {
    id: "bistro-chef",
    name: "Bistro Chef",
    prompt: "Warm bistro chef — deep dark dining room canvas, burnt orange accent, menu-card style blocks with parchment inner surfaces, italic serif headings, wax-seal avatar circle, candlelight radial glow from center, slow warm fade-in motion, cozy and appetizing",
  },
  {
    id: "law-firm",
    name: "Law Firm",
    prompt: "Professional law firm — cool grey canvas, deep navy accent, formal serif display font, left-aligned header with thin ruled underline, square blocks, solid flat background, no glow, no motion, credential list formatted like a case brief, authoritative and restrained",
  },
  {
    id: "fitness-energy",
    name: "Fitness Energy",
    prompt: "High-energy fitness coach — near-black canvas, lime green accent, condensed display font at heavy weight, uppercase section labels, compact dense spacing, square blocks, diagonal slash dividers, aggressive slide-in motion, motivational and relentless",
  },
  {
    id: "book-writer",
    name: "Book Writer",
    prompt: "Literary book writer — aged cream canvas, deep burgundy accent, serif fonts throughout, split two-column header with name and genre tag, warm page-paper block surfaces, chapter-number style section labels, drop-cap on bio paragraph, quiet ribbon dividers, no motion, literary and quietly proud",
  },
  {
    id: "finance-ledger",
    name: "Finance Ledger",
    prompt: "Finance ledger precision — light grey-green canvas, emerald accent, monospace font for data and metrics, proportional sans for prose, compact tight spacing, square zero-radius blocks, subtle ledger-line grid undertone, structured and data-driven",
  },
  {
    id: "glass-modern",
    name: "Glass Modern",
    prompt: "Modern glassmorphism — dark blue-grey canvas, soft white accent, frosted glass block surfaces with backdrop-blur, large block roundness, subtle inner border, deep space gradient background with ambient glow pools behind cards, premium and futuristic",
  },
  {
    id: "candy-pop",
    name: "Candy Pop",
    prompt: "Playful candy pop — white canvas, bright candy pink and electric yellow accents, pill blocks, polka dot pattern background, circle avatar with bouncy shadow, spring-physics entrance motion, rounded bubbly font, confetti dividers, fun and irresistibly youthful",
  },
  {
    id: "desert-earth",
    name: "Desert Earth",
    prompt: "Desert earth tones — warm sand canvas, rust and burnt clay accents, rounded blocks, noise-texture background, terracotta block surfaces, display serif headings, hand-drawn style dividers, no motion, grounded and southwestern",
  },
  {
    id: "midnight-indigo",
    name: "Midnight Indigo",
    prompt: "Midnight indigo — deep indigo canvas, periwinkle accent, nebula gradient background with soft star-noise texture, rounded blocks, ambient violet bloom glow, slow drift entrance animation, calm and contemplative like a clear night sky",
  },
  {
    id: "chalk-classroom",
    name: "Chalk Classroom",
    prompt: "Chalkboard classroom — dark green board canvas, chalk yellow accent, chalk-white body text, rough chalk texture background, square blocks with chalk-stroke borders, handwriting font for labels, rounded sans-serif for body, subtle float-in motion, educational and friendly",
  },
  {
    id: "brutalist-print",
    name: "Brutalist Print",
    prompt: "Brutalist print — off-white canvas, pure black as primary, zero border-radius everywhere, thick black borders on all blocks, bold black rectangle behind hero name in newspaper cutout style, ultra-heavy display font at extreme sizes, dense grid layout, rotated section labels, no glow, no shadow, no motion, raw and confrontational",
  },
  {
    id: "vaporwave-nostalgia",
    name: "Vaporwave Nostalgia",
    prompt: "Vaporwave nostalgia — purple-to-hot-pink gradient canvas, cyan accent, 3D perspective grid floor background, chrome serif display font, CRT scanline overlay, reflective chrome avatar ring, glitch-flicker animation on name, floating geometric shapes, 80s outrun nostalgia",
  },
  {
    id: "architect-studio",
    name: "Architect Studio",
    prompt: "Minimalist architect studio — white canvas, raw concrete and black ink tones, grotesque font throughout, left-aligned header with an ultra-thin ruled line, zero border-radius, hairline borders on blocks, generous whitespace, small-caps section numbers, no motion, no glow, Mies van der Rohe restraint",
  },
  {
    id: "jazz-vinyl",
    name: "Jazz Vinyl",
    prompt: "Jazz vinyl record — warm near-black canvas, muted gold and dusty amber accents, Blue Note Records inspired bold asymmetric typography, condensed display font mixed with italic serif, vinyl groove circular texture behind avatar, geometric color blocks as dividers, warm analogue glow, sophisticated and improvisational",
  },
  {
    id: "startup-pitch",
    name: "Startup Pitch",
    prompt: "Startup pitch deck energy — white canvas, electric violet accent, bold sans-serif headings, metric-forward layout with large KPI numbers as section heroes, progress-bar style skill blocks, subtle confetti-dot background, pill tech-stack tags, smooth slide-up entrance motion, confident and clear",
  },
  {
    id: "wabi-sabi",
    name: "Wabi-Sabi",
    prompt: "Japanese wabi-sabi — warm grey canvas, charcoal ink and muted moss accents, hand-brushed stroke texture overlay, Japanese-inspired serif headings, generous negative space between sections, circle avatar with irregular ink border, no motion, no glow, imperfect asymmetric block placement, meditative and quiet",
  },
  {
    id: "sci-fi-command",
    name: "Sci-Fi Command",
    prompt: "Sci-fi command center — dark navy canvas, electric blue accent, HUD-style block borders with corner notches, geometric display font, animated scanning line on hero section, radial grid background, status-badge pill elements, monospace data readouts, holographic glow, Starfleet meets SpaceX",
  },
  {
    id: "indie-zine",
    name: "Indie Zine",
    prompt: "Indie DIY zine — white canvas, electric red accent, typewriter body font, cut-and-paste block arrangement with slight rotations, hand-drawn borders, misregistered CMYK shadow effect on headings, tape-strip dividers, rough paper texture background, anti-design energy with genuine craft, no motion",
  },
  {
    id: "botanical-studio",
    name: "Botanical Studio",
    prompt: "Botanical illustration studio — ivory canvas, deep botanical green and warm earth accents, italic serif display font, organic flowing section dividers inspired by botanical line drawings, leaf-vein background texture, rounded blocks, slow gentle fade-in motion, natural and curated",
  },
  {
    id: "crypto-degen",
    name: "Crypto Degen",
    prompt: "Crypto degen on-chain — black canvas, neon green and deep purple accents, monospace font throughout, wallet-address style truncated labels, ticker-style scrolling subtitle, matrix rain background texture, square zero-radius blocks, aggressive pulse animation on CTA elements, raw and on-chain",
  },
  {
    id: "cottagecore",
    name: "Cottagecore",
    prompt: "Cottagecore cozy — warm linen canvas, dusty rose and sage green accents, italic serif headings, floral sprig motifs as section dividers, watercolor wash block backgrounds, rounded blocks, soft drop shadows, gentle fade-up motion, rustic and tender",
  },
  {
    id: "dark-academia",
    name: "Dark Academia",
    prompt: "Dark academia — aged sepia canvas, warm candlelight and mahogany accents, generous-size serif display font, Oxford library mood, aged paper block surfaces, leather-texture dividers, scholarly footnote-style links, candlelight radial glow, slow dissolve entrance, erudite and brooding",
  },
  {
    id: "y2k-chrome",
    name: "Y2K Chrome",
    prompt: "Y2K chrome revival — silver gradient canvas, hot pink and electric blue accents, chrome metallic block surfaces with specular highlights, heavy impact display font, iridescent shimmer on avatar, bold drop shadows, pixel border accents, early-internet optimism energy, expressive entrance motion",
  },
  {
    id: "ceramics-maker",
    name: "Ceramics Maker",
    prompt: "Handmade ceramics studio — matte warm white canvas, clay brown and terracotta accents, italic serif headings, hand-thrown vessel silhouette as background watermark, rough linen texture overlay, slightly irregular blocks evoking thumbprint clay marks, no motion, earthy and artisanal",
  },
  {
    id: "fashion-editorial",
    name: "Fashion Editorial",
    prompt: "High-fashion editorial — stark white canvas, jet black and dusty mauve accents, hairline-stroke didone display font at very large size, ultra-condensed layout, full-bleed section backgrounds alternating black and white, em-dash separators, zero block roundness, Vogue editorial tension and luxury",
  },
  {
    id: "neon-ramen",
    name: "Neon Ramen",
    prompt: "Tokyo neon ramen bar — deep charcoal canvas, warm orange-red accent, vertical text labels on sections, paper lantern glow orbs as section backgrounds, rounded blocks, neon tube outline borders, chopstick-style divider lines, bold Japanese-inspired heading font, warm and energetic street-food atmosphere",
  },
  {
    id: "glitch-art",
    name: "Glitch Art",
    prompt: "Glitch art experiment — near-black canvas, RGB split chromatic aberration dual accents, glitch displacement animation on avatar and heading on load, corrupted pixel dividers, VHS tracking noise background, monospace font, pill blocks with scanline fill, distorted and post-digital",
  },
  {
    id: "mountain-guide",
    name: "Mountain Guide",
    prompt: "Mountain trail guide — slate grey canvas, alpine teal accent, snow white secondary, contour-line topographic background texture, condensed heading font, elevation-badge style block labels, rounded blocks, rugged but structured, adventure and endurance",
  },
  {
    id: "podcast-host",
    name: "Podcast Host",
    prompt: "Podcast host studio — warm dark canvas, amber mic-light accent, cream secondary tone, soundwave waveform as hero background graphic, episode-list style block layout with play-button affordance, pill blocks, warm low studio glow, conversational and inviting",
  },
  {
    id: "neurodivergent-focus",
    name: "Neurodivergent Focus",
    prompt: "ADHD-friendly focus design — cool grey canvas, electric teal and soft lavender accents, high contrast text, chunky rounded blocks with thick borders, highly legible accessibility-first font, large font sizes, ample whitespace, zero decorative noise, clear visual hierarchy, calm but stimulating",
  },
] as const;

export const AI_STYLE_PRESET_SAMPLE_SIZE = 10;

export function pickRandomStylePresets(
  count = AI_STYLE_PRESET_SAMPLE_SIZE,
): AiStylePreset[] {
  const pool = [...AI_STYLE_PRESETS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(count, pool.length));
}

export function getAiStylePresetById(id: string): AiStylePreset | undefined {
  return AI_STYLE_PRESETS.find((preset) => preset.id === id);
}
