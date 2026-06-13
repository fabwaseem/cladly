-- CreateTable
CREATE TABLE "skin_customization" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "skinId" TEXT NOT NULL,
    "colors" JSONB,
    "typography" JSONB,
    "layout" JSONB,
    "background" JSONB,
    "source" TEXT NOT NULL DEFAULT 'user',
    "label" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "skin_customization_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "skin_customization_profileId_idx" ON "skin_customization"("profileId");

-- CreateIndex
CREATE UNIQUE INDEX "skin_customization_profileId_skinId_key" ON "skin_customization"("profileId", "skinId");

-- AddForeignKey
ALTER TABLE "skin_customization" ADD CONSTRAINT "skin_customization_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
