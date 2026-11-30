-- CreateTable
CREATE TABLE IF NOT EXISTS "Outreach" (
    "id" SERIAL NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "campaign" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "name" TEXT NOT NULL,
    "role" TEXT,
    "channel" TEXT NOT NULL,
    "target" TEXT NOT NULL,
    "subject" TEXT,
    "body" TEXT NOT NULL,
    "note" TEXT,
    "sentAt" TIMESTAMP(3),
    "repliedAt" TIMESTAMP(3),

    CONSTRAINT "Outreach_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Outreach_campaign_position_idx" ON "Outreach"("campaign", "position");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "Outreach_campaign_name_channel_key" ON "Outreach"("campaign", "name", "channel");
