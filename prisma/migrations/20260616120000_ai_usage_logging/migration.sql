-- CreateEnum
CREATE TYPE "AiCreditEventType" AS ENUM ('charge', 'refund', 'period_reset');

-- CreateEnum
CREATE TYPE "AiApiUsageStatus" AS ENUM ('success', 'error');

-- AlterTable
ALTER TABLE "ai_credit_balance" ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "ai_credit_event" ADD COLUMN "type" "AiCreditEventType" NOT NULL DEFAULT 'charge',
ADD COLUMN "usageLogId" TEXT;

-- CreateTable
CREATE TABLE "ai_api_usage_log" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "feature" VARCHAR(32) NOT NULL,
    "model" VARCHAR(64) NOT NULL,
    "status" "AiApiUsageStatus" NOT NULL,
    "inputTokens" INTEGER,
    "outputTokens" INTEGER,
    "cachedInputTokens" INTEGER,
    "totalTokens" INTEGER,
    "estimatedCostUsd" DECIMAL(12,6) NOT NULL,
    "creditsCharged" INTEGER NOT NULL DEFAULT 0,
    "latencyMs" INTEGER,
    "errorCode" VARCHAR(64),
    "errorMessage" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_api_usage_log_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ai_api_usage_log_userId_createdAt_idx" ON "ai_api_usage_log"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "ai_api_usage_log_feature_createdAt_idx" ON "ai_api_usage_log"("feature", "createdAt");

-- CreateIndex
CREATE INDEX "ai_api_usage_log_status_createdAt_idx" ON "ai_api_usage_log"("status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "ai_credit_event_usageLogId_key" ON "ai_credit_event"("usageLogId");

-- AddForeignKey
ALTER TABLE "ai_api_usage_log" ADD CONSTRAINT "ai_api_usage_log_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_credit_event" ADD CONSTRAINT "ai_credit_event_usageLogId_fkey" FOREIGN KEY ("usageLogId") REFERENCES "ai_api_usage_log"("id") ON DELETE SET NULL ON UPDATE CASCADE;
