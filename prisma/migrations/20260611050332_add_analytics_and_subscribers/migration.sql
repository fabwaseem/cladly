-- AlterTable
ALTER TABLE "profile" ADD COLUMN     "collectEmails" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "profile_view" ADD COLUMN     "country" VARCHAR(2),
ADD COLUMN     "deviceType" VARCHAR(16),
ADD COLUMN     "referrerHost" VARCHAR(255);

-- CreateTable
CREATE TABLE "link_click" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "linkId" TEXT,
    "linkTitle" TEXT NOT NULL,
    "linkPlatform" TEXT NOT NULL,
    "linkUrl" TEXT NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "referrerHost" VARCHAR(255),
    "country" VARCHAR(2),
    "deviceType" VARCHAR(16),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "link_click_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subscriber" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "email" VARCHAR(320) NOT NULL,
    "name" VARCHAR(100),
    "source" VARCHAR(255),
    "country" VARCHAR(2),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "subscriber_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "link_click_profileId_createdAt_idx" ON "link_click"("profileId", "createdAt");

-- CreateIndex
CREATE INDEX "link_click_linkId_idx" ON "link_click"("linkId");

-- CreateIndex
CREATE INDEX "subscriber_profileId_createdAt_idx" ON "subscriber"("profileId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "subscriber_profileId_email_key" ON "subscriber"("profileId", "email");

-- AddForeignKey
ALTER TABLE "link_click" ADD CONSTRAINT "link_click_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "link_click" ADD CONSTRAINT "link_click_linkId_fkey" FOREIGN KEY ("linkId") REFERENCES "link"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscriber" ADD CONSTRAINT "subscriber_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
