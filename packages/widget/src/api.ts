import { getApiUrl } from "./config";
import { getVisitorToken, setVisitorToken } from "./state";
import type {
  ApiError,
  AttachmentRef,
  ChatMessage,
  ConversationSummary,
  PresignUploadResult,
  WidgetConfig,
} from "./types";

const NO_CACHE: RequestInit = {
  cache: "no-store",
  credentials: "omit",
};

export type VisitorSession = {
  visitorId: string;
  visitorToken: string;
  expiresIn: number;
};

function apiBase(): string {
  const base = getApiUrl();
  if (!base) {
    throw new Error("API_URL_NOT_CONFIGURED");
  }
  return base;
}

async function parseError(res: Response): Promise<string> {
  let body: ApiError = {};
  try {
    body = (await res.json()) as ApiError;
  } catch {
    // ignore
  }
  return body.code ?? "REQUEST_FAILED";
}

function visitorHeaders(visitorToken: string): HeadersInit {
  return {
    "Content-Type": "application/json",
    "X-Visitor-Token": visitorToken,
  };
}

export async function initVisitorSession(
  publicKey: string,
): Promise<VisitorSession> {
  const existingToken = getVisitorToken(publicKey);

  const res = await fetch(`${apiBase()}/v1/chat/visitor/session`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "omit",
    body: JSON.stringify({
      widgetPublicKey: publicKey,
      ...(existingToken ? { visitorToken: existingToken } : {}),
    }),
  });

  if (!res.ok) throw new Error(await parseError(res));

  const data = (await res.json()) as VisitorSession;
  setVisitorToken(publicKey, data.visitorToken);
  return data;
}

export async function fetchConfig(publicKey: string): Promise<WidgetConfig> {
  const res = await fetch(
    `${apiBase()}/v1/chat/widget/${encodeURIComponent(publicKey)}`,
    NO_CACHE,
  );
  if (!res.ok) throw new Error(await parseError(res));
  return (await res.json()) as WidgetConfig;
}

export async function listConversations(
  publicKey: string,
  visitorToken: string,
): Promise<ConversationSummary[]> {
  const res = await fetch(
    `${apiBase()}/v1/chat/visitor/${encodeURIComponent(publicKey)}/conversations`,
    {
      ...NO_CACHE,
      headers: visitorHeaders(visitorToken),
    },
  );
  if (!res.ok) throw new Error(await parseError(res));
  const data = (await res.json()) as { conversations: ConversationSummary[] };
  return data.conversations ?? [];
}

export async function createConversation(
  publicKey: string,
  visitorToken: string,
): Promise<string> {
  const res = await fetch(`${apiBase()}/v1/chat/conversations`, {
    method: "POST",
    headers: visitorHeaders(visitorToken),
    credentials: "omit",
    body: JSON.stringify({
      widgetPublicKey: publicKey,
    }),
  });
  if (!res.ok) throw new Error(await parseError(res));
  const data = (await res.json()) as { conversationId: string };
  return data.conversationId;
}

export async function fetchConversation(
  publicKey: string,
  visitorToken: string,
  conversationId: string,
): Promise<ChatMessage[]> {
  const url = new URL(
    `${apiBase()}/v1/chat/conversation/${encodeURIComponent(publicKey)}/${encodeURIComponent(conversationId)}`,
  );
  const res = await fetch(url.toString(), {
    ...NO_CACHE,
    headers: visitorHeaders(visitorToken),
  });
  if (!res.ok) throw new Error(await parseError(res));
  const data = (await res.json()) as { messages: ChatMessage[] };
  return data.messages ?? [];
}

export async function presignUpload(
  publicKey: string,
  visitorToken: string,
  conversationId: string,
  file: File,
): Promise<PresignUploadResult> {
  const res = await fetch(`${apiBase()}/v1/chat/upload/presign`, {
    method: "POST",
    headers: visitorHeaders(visitorToken),
    credentials: "omit",
    body: JSON.stringify({
      widgetPublicKey: publicKey,
      conversationId,
      fileName: file.name,
      mimeType: file.type || "application/octet-stream",
      fileSize: file.size,
    }),
  });
  if (!res.ok) throw new Error(await parseError(res));
  return (await res.json()) as PresignUploadResult;
}

export async function uploadToStorage(
  uploadUrl: string,
  file: File,
  mimeType: string,
): Promise<void> {
  const res = await fetch(uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": mimeType },
    body: file,
  });
  if (!res.ok) {
    throw new Error("UPLOAD_FAILED");
  }
}

export async function uploadAttachment(
  publicKey: string,
  visitorToken: string,
  conversationId: string,
  file: File,
): Promise<AttachmentRef> {
  const presign = await presignUpload(
    publicKey,
    visitorToken,
    conversationId,
    file,
  );
  await uploadToStorage(presign.uploadUrl, file, presign.mimeType);
  return {
    storageKey: presign.storageKey,
    fileName: presign.fileName,
    mimeType: presign.mimeType,
    fileSize: presign.fileSize,
  };
}

export async function downloadTranscript(
  publicKey: string,
  visitorToken: string,
  conversationId: string,
): Promise<void> {
  const url = new URL(
    `${apiBase()}/v1/chat/conversation/${encodeURIComponent(publicKey)}/${encodeURIComponent(conversationId)}/transcript`,
  );
  const res = await fetch(url.toString(), {
    ...NO_CACHE,
    headers: visitorHeaders(visitorToken),
  });
  if (!res.ok) throw new Error(await parseError(res));

  const blob = await res.blob();
  let filename = "conversation.txt";
  const disposition = res.headers.get("Content-Disposition");
  if (disposition) {
    const match = /filename="?([^";\n]+)"?/i.exec(disposition);
    if (match?.[1]) filename = match[1].trim();
  }

  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(objectUrl);
}

export async function postMessage(
  publicKey: string,
  visitorToken: string,
  conversationId: string,
  payload: { message?: string; attachments?: AttachmentRef[] },
): Promise<ChatMessage> {
  const res = await fetch(`${apiBase()}/v1/chat/message`, {
    method: "POST",
    headers: visitorHeaders(visitorToken),
    credentials: "omit",
    body: JSON.stringify({
      widgetPublicKey: publicKey,
      conversationId,
      message: payload.message,
      attachments: payload.attachments,
      pageUrl:
        typeof window !== "undefined" ? window.location.href : undefined,
    }),
  });
  if (!res.ok) throw new Error(await parseError(res));
  const data = (await res.json()) as {
    messageId: string;
    role: "assistant";
    content: string;
    createdAt: string;
  };
  return {
    id: data.messageId,
    role: data.role,
    content: data.content,
    createdAt: data.createdAt,
  };
}
