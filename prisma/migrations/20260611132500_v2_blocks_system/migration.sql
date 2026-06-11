-- V2 blocks system: unify links into a typed blocks list, add contact submissions.

-- CreateTable
CREATE TABLE "block" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "type" VARCHAR(32) NOT NULL,
    "config" JSONB NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "block_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contact_submission" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "blockId" TEXT,
    "name" VARCHAR(100),
    "email" VARCHAR(320),
    "phone" VARCHAR(32),
    "message" VARCHAR(2000) NOT NULL,
    "country" VARCHAR(2),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "contact_submission_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "block_profileId_idx" ON "block"("profileId");

-- CreateIndex
CREATE INDEX "block_profileId_position_idx" ON "block"("profileId", "position");

-- CreateIndex
CREATE INDEX "contact_submission_profileId_createdAt_idx" ON "contact_submission"("profileId", "createdAt");

-- AddForeignKey
ALTER TABLE "block" ADD CONSTRAINT "block_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contact_submission" ADD CONSTRAINT "contact_submission_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- DataMigration: every existing link becomes a "link" block, reusing the same id
-- so historical click rows keep pointing at the right entity.
INSERT INTO "block" ("id", "profileId", "type", "config", "position", "enabled", "createdAt", "updatedAt")
SELECT
    "id",
    "profileId",
    'link',
    jsonb_build_object('platform', "platform", 'title', "title", 'url', "url"),
    "position",
    "enabled",
    "createdAt",
    "updatedAt"
FROM "link";

-- DataMigration: profiles with the legacy subscribe form enabled get a
-- newsletter block appended at the end of their page.
INSERT INTO "block" ("id", "profileId", "type", "config", "position", "enabled", "createdAt", "updatedAt")
SELECT
    gen_random_uuid()::text,
    p."id",
    'newsletter',
    jsonb_build_object(
        'title', 'Stay in the loop',
        'description', 'Get updates straight to your inbox.',
        'buttonLabel', 'Subscribe'
    ),
    COALESCE((SELECT MAX(b."position") + 1 FROM "block" b WHERE b."profileId" = p."id"), 0),
    true,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "profile" p
WHERE p."collectEmails" = true;

-- Repoint click analytics from links to blocks.
ALTER TABLE "link_click" DROP CONSTRAINT "link_click_linkId_fkey";
ALTER TABLE "link_click" RENAME COLUMN "linkId" TO "blockId";
ALTER INDEX "link_click_linkId_idx" RENAME TO "link_click_blockId_idx";

-- AddForeignKey
ALTER TABLE "link_click" ADD CONSTRAINT "link_click_blockId_fkey" FOREIGN KEY ("blockId") REFERENCES "block"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- DropTable
DROP TABLE "link";

-- AlterTable
ALTER TABLE "profile" DROP COLUMN "collectEmails";
