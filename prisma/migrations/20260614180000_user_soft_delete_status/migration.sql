-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('active', 'banned', 'deleted');

-- AlterTable
ALTER TABLE "user" ADD COLUMN "status" "UserStatus" NOT NULL DEFAULT 'active';
ALTER TABLE "user" ADD COLUMN "bannedAt" TIMESTAMP(3);
ALTER TABLE "user" ADD COLUMN "deletedAt" TIMESTAMP(3);

-- Migrate banned users to status
UPDATE "user"
SET
  "status" = 'banned',
  "bannedAt" = COALESCE("updatedAt", NOW())
WHERE "banned" = true;

-- DropColumn
ALTER TABLE "user" DROP COLUMN "banned";

-- CreateIndex
CREATE INDEX "user_status_idx" ON "user"("status");
