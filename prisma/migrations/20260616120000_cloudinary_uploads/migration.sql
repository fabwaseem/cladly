-- CreateEnum
CREATE TYPE "UploadContext" AS ENUM ('avatar', 'seo_og', 'seo_twitter');

-- CreateEnum
CREATE TYPE "UploadStatus" AS ENUM ('pending', 'active', 'replaced', 'deleted');

-- AlterTable
ALTER TABLE "profile" ADD COLUMN IF NOT EXISTS "avatarUrl" VARCHAR(500);

-- CreateTable
CREATE TABLE IF NOT EXISTS "upload" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "context" "UploadContext" NOT NULL,
    "status" "UploadStatus" NOT NULL DEFAULT 'pending',
    "publicId" VARCHAR(255) NOT NULL,
    "url" VARCHAR(500),
    "secureUrl" VARCHAR(500),
    "width" INTEGER,
    "height" INTEGER,
    "bytes" INTEGER,
    "format" VARCHAR(16),
    "resourceType" VARCHAR(16) NOT NULL DEFAULT 'image',
    "folder" VARCHAR(255),
    "mimeType" VARCHAR(100),
    "originalFilename" VARCHAR(255),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "replacedAt" TIMESTAMP(3),
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "upload_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "upload_publicId_key" ON "upload"("publicId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "upload_profileId_context_status_idx" ON "upload"("profileId", "context", "status");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "upload_userId_idx" ON "upload"("userId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "upload_profileId_context_idx" ON "upload"("profileId", "context");

-- AddForeignKey
DO $$ BEGIN
  ALTER TABLE "upload" ADD CONSTRAINT "upload_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  ALTER TABLE "upload" ADD CONSTRAINT "upload_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
