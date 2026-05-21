export const LOGO_MAX_BYTES = 2 * 1024 * 1024;

export const LOGO_ACCEPT = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
} as const;

export const LOGO_ACCEPT_STRING = Object.keys(LOGO_ACCEPT).join(",");

export function validateLogoFile(file: File): string | null {
  const mime = (file.type || "").toLowerCase();
  if (!Object.keys(LOGO_ACCEPT).includes(mime)) {
    return "Use a JPEG, PNG, or WebP image";
  }
  if (file.size <= 0) {
    return "File is empty";
  }
  if (file.size > LOGO_MAX_BYTES) {
    return "Logo must be 2 MB or smaller";
  }
  return null;
}
