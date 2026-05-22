export type WidgetConfig = {
  publicKey: string;
  brandColor: string;
  position: "bottom-right" | "bottom-left";
  welcomeMessage: string;
  placeholder: string;
  botName: string;
  botAvatarUrl: string | null;
  launcherIconUrl: string | null;
  botAvatarSize: number;
  launcherIconSize: number;
  companyName: string;
  fontFamily: string;
  customCss: string;
};

export type ConversationSummary = {
  id: string;
  updatedAt: string;
  preview: string;
  lastMessageAt: string;
};

export type MessageAttachment = {
  id: string;
  kind: "image" | "document";
  mimeType: string;
  fileName: string;
  fileSize: number;
  url: string;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt: string;
  attachments?: MessageAttachment[];
};

export type AttachmentRef = {
  storageKey: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
};

export type PresignUploadResult = {
  uploadUrl: string;
  storageKey: string;
  kind: "image" | "document";
  mimeType: string;
  fileName: string;
  fileSize: number;
  expiresIn: number;
};

export type ApiError = {
  code?: string;
  message?: string;
};

export type Screen = "home" | "messages" | "chat";
