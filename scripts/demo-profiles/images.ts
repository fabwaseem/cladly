/** Stable Unsplash CDN URLs — free, hotlink-friendly. */
export function unsplash(photoId: string, width = 800): string {
  return `https://images.unsplash.com/${photoId}?w=${width}&q=80&auto=format&fit=crop`;
}

/** Curated photo ids matched to skin themes (all verified Unsplash assets). */
export const PHOTOS = {
  cladlyHero: "photo-1618005182384-a83a8bd57fbe",
  cladlyUi: "photo-1467232004584-a241de8bcf5d",
  cladlyTeam: "photo-1522071820081-009f0129c71c",
  cladlyMobile: "photo-151294193766afd3-90a2746e5f3d",

  codeTerminal: "photo-1555066931-4365d14bab8c",
  codeDark: "photo-1498050108023-c5249f4df085",
  codeGit: "photo-1516031190212-da133013de50",

  designStudio: "photo-1561070791-2526d30994b5",
  designMinimal: "photo-1618005182384-a83a8bd57fbe",
  designTypography: "photo-1626785774573-4b799315345d",
  designPalette: "photo-1541701494587-a034c6114a83",

  concertStage: "photo-1470229722913-7c0e2dbbafd3",
  vinyl: "photo-1619983081563-430f63702706",
  studioMic: "photo-1598488035139-bdbb2231d095",

  doctorClinic: "photo-1576091160399-112ba8d25d1f",
  medicalTeam: "photo-1579686314135-4589455a0a08",

  cameraLens: "photo-1452587925148-ce544e53e304",
  portraitBW: "photo-1531747017812-79c087229544",
  streetPhoto: "photo-1441974231531-c6227db76b6e",
  goldenHour: "photo-1506905925346-21bda4d32df4",
  neonCity: "photo-1550684846-fac9c5b4e853",
  forestMist: "photo-1470071459604-3b5ec3a7fe05",

  chefPlate: "photo-1414235077426-3389899772ef",
  kitchen: "photo-1556910103-1c02745aae4d",
  restaurant: "photo-1517248135467-4c7edcad34c4",
  ingredients: "photo-1504674900247-0877df9cc836",

  lawLibrary: "photo-1589829545856-d10d557cf95f",
  legalDesk: "photo-1450101499163-c8848c66ca85",

  gymWorkout: "photo-1571019614242-c5c5dee9f50e",
  runningTrack: "photo-1476480862126-209bfaa8edc8",
  yoga: "photo-1544367567-0f2fcb009e0b",

  classroom: "photo-1503676260728-1c00da094a0b",
  books: "photo-1481627834876-b7833e8f5570",
  lecture: "photo-1524178232363-1fb2b075b655",

  creatorNeon: "photo-1611162616305-c69b393dfaef",

  financeChart: "photo-1554224155-6726b3ff858f",
  officeGlass: "photo-1486406146926-c627a92ad1ab",

  architectureModern: "photo-1487958449943-606cbefa7c76",
  blueprint: "photo-1503387762-592deb58ef4e",
  skyscraper: "photo-1511818966892-d7d671b4755b",
  interiorArch: "photo-1618221195710-dd6b41faaea6",

  writerDesk: "photo-1456513080510-7bf3a84b82f8",
  coffeeWriting: "photo-1455390572745-bac287204eaa",
  productShot: "photo-1523275335684-37898b6baf30",
} as const;

export function u(photo: (typeof PHOTOS)[keyof typeof PHOTOS], width?: number) {
  return unsplash(photo, width);
}
