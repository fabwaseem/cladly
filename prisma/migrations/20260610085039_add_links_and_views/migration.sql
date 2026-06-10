-- AlterTable
ALTER TABLE "profile" ADD COLUMN     "views" INTEGER NOT NULL DEFAULT 0,
ALTER COLUMN "skinId" SET DEFAULT 'skin.base';

-- CreateTable
CREATE TABLE "link" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "clicks" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "link_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "link_profileId_idx" ON "link"("profileId");

-- CreateIndex
CREATE INDEX "link_profileId_position_idx" ON "link"("profileId", "position");

-- AddForeignKey
ALTER TABLE "link" ADD CONSTRAINT "link_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
