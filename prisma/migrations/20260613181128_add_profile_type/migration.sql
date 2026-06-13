-- CreateEnum
CREATE TYPE "ProfileType" AS ENUM ('personal', 'business');

-- AlterTable
ALTER TABLE "profile" ADD COLUMN     "profileType" "ProfileType" NOT NULL DEFAULT 'personal';
