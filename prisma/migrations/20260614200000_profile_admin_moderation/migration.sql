-- AlterTable
ALTER TABLE "profile" ADD COLUMN "adminDisabled" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "profile" ADD COLUMN "adminDisabledAt" TIMESTAMP(3);
ALTER TABLE "profile" ADD COLUMN "featured" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "profile" ADD COLUMN "featuredAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "profile_adminDisabled_idx" ON "profile"("adminDisabled");
CREATE INDEX "profile_featured_idx" ON "profile"("featured");
