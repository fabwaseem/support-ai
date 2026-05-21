export type AnalyticsOverview = {
  period: {
    days: number;
    start: string;
    end: string;
    previousStart: string;
    previousEnd: string;
  };
  summary: {
    widgets: { total: number; active: number };
    conversations: {
      total: number;
      inPeriod: number;
      previousPeriod: number;
      changePercent: number;
    };
    messages: {
      total: number;
      inPeriod: number;
      userInPeriod: number;
      assistantInPeriod: number;
      previousPeriod: number;
      changePercent: number;
    };
    visitors: { total: number; newInPeriod: number };
    tokens: { inPeriodIn: number; inPeriodOut: number };
    attachments: { inPeriod: number };
    handoffs: { inPeriod: number };
    knowledge: { total: number; ready: number; failed: number };
    engagementRate: number;
    avgMessagesPerConversation: number;
  };
  series: {
    conversations: { date: string; count: number }[];
    messages: { date: string; user: number; assistant: number }[];
    visitors: { date: string; count: number }[];
  };
  byWidget: {
    widgetId: string;
    name: string;
    isActive: boolean;
    conversations: number;
    messages: number;
  }[];
  byOrigin: { origin: string; count: number }[];
  byHour: { hour: number; count: number }[];
  recentConversations: {
    id: string;
    widgetId: string;
    widgetName: string;
    updatedAt: string;
    origin: string | null;
    messageCount: number;
    preview: string;
  }[];
};

export type WidgetAnalyticsOverview = AnalyticsOverview & {
  widget: {
    id: string;
    name: string;
    isActive: boolean;
    publicKey: string;
  };
};
