-- Restore Better Auth admin plugin `banned` field (removed in favor of status).
ALTER TABLE "user" ADD COLUMN "banned" BOOLEAN NOT NULL DEFAULT false;

UPDATE "user"
SET "banned" = true
WHERE "status" = 'banned';
