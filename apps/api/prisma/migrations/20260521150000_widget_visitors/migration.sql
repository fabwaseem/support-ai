CREATE TABLE "widget_visitors" (
    "id" TEXT NOT NULL,
    "widgetId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userAgent" TEXT,

    CONSTRAINT "widget_visitors_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "widget_visitors_widgetId_idx" ON "widget_visitors"("widgetId");

ALTER TABLE "widget_visitors" ADD CONSTRAINT "widget_visitors_widgetId_fkey" FOREIGN KEY ("widgetId") REFERENCES "widgets"("id") ON DELETE CASCADE ON UPDATE CASCADE;
