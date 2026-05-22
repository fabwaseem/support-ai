import { api } from "@/lib/api";
import { validateWidgetIconFile } from "@/lib/validators/widget-icon-upload";

export type WidgetIconAsset = "bot-avatar" | "launcher-icon";

export type WidgetIconPresignResult = {
  uploadUrl: string;
  storageKey: string;
  mimeType: string;
  fileName: string;
  fileSize: number;
  expiresIn: number;
};

export type WidgetIconConfirmResult = {
  assetUrl: string;
  storageKey: string;
};

export async function uploadWidgetIcon(
  widgetId: string,
  asset: WidgetIconAsset,
  file: File,
): Promise<WidgetIconConfirmResult> {
  const validationError = validateWidgetIconFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const mimeType = file.type.toLowerCase();
  const { data: presign } = await api.post<WidgetIconPresignResult>(
    `/v1/widgets/${widgetId}/icons/presign`,
    {
      asset,
      fileName: file.name,
      mimeType,
      fileSize: file.size,
    },
  );

  const putRes = await fetch(presign.uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": presign.mimeType },
    body: file,
  });

  if (!putRes.ok) {
    throw new Error("Upload to storage failed");
  }

  const { data: confirmed } = await api.post<WidgetIconConfirmResult>(
    `/v1/widgets/${widgetId}/icons/confirm`,
    {
      asset,
      storageKey: presign.storageKey,
    },
  );

  return confirmed;
}

export async function removeWidgetIcon(
  widgetId: string,
  asset: WidgetIconAsset,
): Promise<void> {
  await api.delete(`/v1/widgets/${widgetId}/icons`, {
    data: { asset },
  });
}
