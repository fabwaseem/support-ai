-- Drop one-conversation-per-visitor constraint; allow multiple threads per visitor.
DROP INDEX IF EXISTS "conversations_widgetId_sessionId_key";

CREATE INDEX "conversations_widgetId_sessionId_updatedAt_idx"
  ON "conversations"("widgetId", "sessionId", "updatedAt" DESC);
