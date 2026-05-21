import { api } from "@/lib/api";
import { validateLogoFile } from "@/lib/validators/logo-upload";

export type LogoPresignResult = {
  uploadUrl: string;
  storageKey: string;
  mimeType: string;
  fileName: string;
  fileSize: number;
  expiresIn: number;
};

export type LogoConfirmResult = {
  logoUrl: string;
  storageKey: string;
};

export async function uploadCompanyLogo(
  file: File,
  options?: { companyId?: string; pending?: boolean },
): Promise<LogoConfirmResult> {
  const validationError = validateLogoFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const mimeType = file.type.toLowerCase();
  const { data: presign } = await api.post<LogoPresignResult>(
    "/v1/companies/logo/presign",
    {
      fileName: file.name,
      mimeType,
      fileSize: file.size,
      ...(options?.companyId ? { companyId: options.companyId } : {}),
      ...(options?.pending ? { pending: true } : {}),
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

  const { data: confirmed } = await api.post<LogoConfirmResult>(
    "/v1/companies/logo/confirm",
    {
      storageKey: presign.storageKey,
      ...(options?.companyId ? { companyId: options.companyId } : {}),
      ...(options?.pending ? { pending: true } : {}),
    },
  );

  return confirmed;
}
