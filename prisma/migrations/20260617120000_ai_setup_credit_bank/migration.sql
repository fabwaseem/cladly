-- AlterEnum
ALTER TYPE "AiCreditEventType" ADD VALUE IF NOT EXISTS 'top_up';

-- AlterTable
ALTER TABLE "ai_credit_balance" ADD COLUMN IF NOT EXISTS "purchasedCredits" INTEGER NOT NULL DEFAULT 0;

ALTER TABLE "ai_credit_balance" DROP COLUMN IF EXISTS "periodStart";
ALTER TABLE "ai_credit_balance" DROP COLUMN IF EXISTS "periodEnd";
ALTER TABLE "ai_credit_balance" DROP COLUMN IF EXISTS "rolloverCredits";
