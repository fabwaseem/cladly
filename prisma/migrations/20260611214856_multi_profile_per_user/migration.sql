-- DropIndex
DROP INDEX "profile_userId_key";

-- CreateIndex
CREATE INDEX "profile_userId_idx" ON "profile"("userId");
