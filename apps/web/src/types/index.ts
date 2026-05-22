export type Company = {
  id: string;
  name: string;
  slug: string;
  websiteUrl: string | null;
  logoUrl: string | null;
  isSelected: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CompanyDetail = Company & {
  _count?: { widgets: number };
};

export type WidgetPosition = "bottom-right" | "bottom-left";
export type AIModel = "gpt-4o-mini" | "gpt-4o" | "gpt-3.5-turbo";
export type WidgetFontFamily =
  | "inter"
  | "system"
  | "roboto"
  | "open-sans"
  | "lato"
  | "poppins"
  | "merriweather"
  | "georgia"
  | "dm-sans";

export type Widget = {
  id: string;
  companyId: string;
  publicKey: string;
  name: string;
  isActive: boolean;

  brandColor: string;
  position: WidgetPosition;
  welcomeMessage: string;
  placeholder: string;
  botName: string;
  botAvatarUrl: string | null;
  launcherIconUrl: string | null;
  botAvatarSize: number;
  launcherIconSize: number;
  fontFamily: WidgetFontFamily;
  customCss: string;

  systemPrompt: string | null;
  model: AIModel;
  temperature: number;
  maxTokens: number;
  businessContext: string;
  ragEnabled: boolean;
  ragTopK: number;

  allowedOrigins: string[];

  installSiteUrl: string | null;
  installVerifiedAt: string | null;

  createdAt: string;
  updatedAt: string;
};

export type MessageAttachment = {
  id: string;
  kind: "image" | "document";
  mimeType: string;
  fileName: string;
  fileSize: number;
  url: string;
};

export type ChatMessageRow = {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt: string;
  attachments?: MessageAttachment[];
};

export type ConversationListItem = {
  id: string;
  sessionId: string;
  origin: string | null;
  messageCount: number;
  lastMessage: {
    content: string;
    role: "user" | "assistant" | "system";
    createdAt: string;
  } | null;
  createdAt: string;
  updatedAt: string;
};

export type ConversationsList = {
  items: ConversationListItem[];
  total: number;
  limit: number;
  offset: number;
};

export type KnowledgeDocStatus = "pending" | "indexing" | "ready" | "failed";
export type KnowledgeSourceType = "upload" | "text";

export type KnowledgeDocument = {
  id: string;
  widgetId: string;
  title: string;
  sourceType: KnowledgeSourceType;
  fileName: string | null;
  mimeType: string | null;
  contentPreview: string;
  fullTextLength: number;
  status: KnowledgeDocStatus;
  errorMessage: string | null;
  chunkCount: number;
  createdAt: string;
  updatedAt: string;
};

export type KnowledgeDocumentContent = KnowledgeDocument & {
  content: string;
};

export type ConversationDetail = {
  id: string;
  sessionId: string;
  origin: string | null;
  userAgent: string | null;
  createdAt: string;
  updatedAt: string;
  widget: { id: string; name: string; publicKey: string };
  messages: ChatMessageRow[];
};
