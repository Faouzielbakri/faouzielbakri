-- First migration. Written with IF NOT EXISTS on purpose: the production
-- database was created by `prisma db push` before migrations existed, so this
-- has to be safe to run against tables that are already there. Later
-- migrations are plain `prisma migrate dev` output.

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE IF NOT EXISTS "Event" (
    "id" SERIAL NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "name" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "hero" TEXT,
    "visitor" TEXT NOT NULL,
    "source" TEXT,
    "country" TEXT,
    "city" TEXT,
    "device" TEXT,
    "browser" TEXT,
    "os" TEXT,
    "props" JSONB,

    CONSTRAINT "Event_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "FormResponse" (
    "id" SERIAL NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "slug" TEXT NOT NULL,
    "respondent" TEXT NOT NULL,
    "answers" JSONB NOT NULL,
    "summary" TEXT,
    "sentAt" TIMESTAMP(3),
    "sends" INTEGER NOT NULL DEFAULT 0,
    "country" TEXT,
    "city" TEXT,
    "device" TEXT,
    "browser" TEXT,
    "os" TEXT,

    CONSTRAINT "FormResponse_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Event_createdAt_idx" ON "Event"("createdAt");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Event_name_createdAt_idx" ON "Event"("name", "createdAt");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Event_visitor_createdAt_idx" ON "Event"("visitor", "createdAt");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "FormResponse_slug_updatedAt_idx" ON "FormResponse"("slug", "updatedAt");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "FormResponse_slug_respondent_key" ON "FormResponse"("slug", "respondent");

