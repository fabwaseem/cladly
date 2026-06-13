-- Custom skins flow: move appearance into SkinCustomization, support multiple named customs per profile

-- SkinCustomization: add new columns
ALTER TABLE "skin_customization" ADD COLUMN IF NOT EXISTS "baseSkinId" TEXT;
ALTER TABLE "skin_customization" ADD COLUMN IF NOT EXISTS "name" TEXT;
ALTER TABLE "skin_customization" ADD COLUMN IF NOT EXISTS "previewAccent" TEXT;

-- Migrate existing rows
UPDATE "skin_customization"
SET
  "baseSkinId" = COALESCE("skinId", 'skin.base'),
  "name" = COALESCE("label", 'Custom look')
WHERE "baseSkinId" IS NULL OR "name" IS NULL;

ALTER TABLE "skin_customization" ALTER COLUMN "baseSkinId" SET NOT NULL;
ALTER TABLE "skin_customization" ALTER COLUMN "name" SET NOT NULL;

-- Drop legacy constraints and columns on skin_customization
DROP INDEX IF EXISTS "skin_customization_profileId_skinId_key";
ALTER TABLE "skin_customization" DROP COLUMN IF EXISTS "skinId";
ALTER TABLE "skin_customization" DROP COLUMN IF EXISTS "isActive";
ALTER TABLE "skin_customization" DROP COLUMN IF EXISTS "label";

CREATE INDEX IF NOT EXISTS "skin_customization_profileId_baseSkinId_idx"
  ON "skin_customization"("profileId", "baseSkinId");

-- Profile: remove legacy appearance fields (now stored in custom skins / tokens)
ALTER TABLE "profile" DROP COLUMN IF EXISTS "accentColor";
ALTER TABLE "profile" DROP COLUMN IF EXISTS "fontId";
