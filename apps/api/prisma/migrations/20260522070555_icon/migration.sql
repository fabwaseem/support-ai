-- DropIndex
DROP INDEX "conversations_widgetId_sessionId_updatedAt_idx";

-- AlterTable
ALTER TABLE "widget_visitors" ALTER COLUMN "lastSeenAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "widgets" ADD COLUMN     "launcherIconUrl" TEXT;

-- CreateIndex
CREATE INDEX "conversations_widgetId_sessionId_updatedAt_idx" ON "conversations"("widgetId", "sessionId", "updatedAt");
