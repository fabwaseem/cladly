-- CreateEnum
CREATE TYPE "UploadContext" AS ENUM ('avatar', 'seo_og', 'seo_twitter', 'favicon', 'block_asset');

-- CreateEnum
CREATE TYPE "UploadStatus" AS ENUM ('pending', 'active', 'replaced', 'deleted');

-- AlterTable
ALTER TABLE "profile" ADD COLUMN     "avatarUrl" VARCHAR(500);

-- CreateTable
CREATE TABLE "upload" (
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
CREATE UNIQUE INDEX "upload_publicId_key" ON "upload"("publicId");

-- CreateIndex
CREATE INDEX "upload_profileId_context_status_idx" ON "upload"("profileId", "context", "status");

-- CreateIndex
CREATE INDEX "upload_userId_idx" ON "upload"("userId");

-- CreateIndex
CREATE INDEX "upload_profileId_context_idx" ON "upload"("profileId", "context");

-- AddForeignKey
ALTER TABLE "upload" ADD CONSTRAINT "upload_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "upload" ADD CONSTRAINT "upload_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
