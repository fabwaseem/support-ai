import { getApiUrl } from "./config";
import type {
  ApiError,
  AttachmentRef,
  ChatMessage,
  PresignUploadResult,
  WidgetConfig,
} from "./types";

const NO_CACHE: RequestInit = {
  cache: "no-store",
  credentials: "omit",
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

export async function fetchConfig(publicKey: string): Promise<WidgetConfig> {
  const res = await fetch(
    `${apiBase()}/v1/chat/widget/${encodeURIComponent(publicKey)}`,
    NO_CACHE,
  );
  if (!res.ok) throw new Error(await parseError(res));
  return (await res.json()) as WidgetConfig;
}

export async function fetchSession(
  publicKey: string,
  sessionId: string,
): Promise<{ messages: ChatMessage[] }> {
  try {
    const res = await fetch(
      `${apiBase()}/v1/chat/session/${encodeURIComponent(publicKey)}/${encodeURIComponent(sessionId)}`,
      NO_CACHE,
    );
    if (!res.ok) return { messages: [] };
    return (await res.json()) as { messages: ChatMessage[] };
  } catch {
    return { messages: [] };
  }
}

export async function presignUpload(
  publicKey: string,
  sessionId: string,
  file: File,
): Promise<PresignUploadResult> {
  const res = await fetch(`${apiBase()}/v1/chat/upload/presign`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "omit",
    body: JSON.stringify({
      widgetPublicKey: publicKey,
      sessionId,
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
  sessionId: string,
  file: File,
): Promise<AttachmentRef> {
  const presign = await presignUpload(publicKey, sessionId, file);
  await uploadToStorage(presign.uploadUrl, file, presign.mimeType);
  return {
    storageKey: presign.storageKey,
    fileName: presign.fileName,
    mimeType: presign.mimeType,
    fileSize: presign.fileSize,
  };
}

export async function postMessage(
  publicKey: string,
  sessionId: string,
  payload: { message?: string; attachments?: AttachmentRef[] },
): Promise<ChatMessage> {
  const res = await fetch(`${apiBase()}/v1/chat/message`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "omit",
    body: JSON.stringify({
      widgetPublicKey: publicKey,
      sessionId,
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
