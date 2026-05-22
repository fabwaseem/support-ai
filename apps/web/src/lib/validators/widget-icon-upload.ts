export const WIDGET_ICON_MAX_BYTES = 1024 * 1024;

export const WIDGET_ICON_ACCEPT = {
  "image/png": [".png"],
  "image/svg+xml": [".svg"],
} as const;

export const WIDGET_ICON_ACCEPT_STRING = Object.keys(WIDGET_ICON_ACCEPT).join(",");

export function validateWidgetIconFile(file: File): string | null {
  const mime = (file.type || "").toLowerCase();
  if (!Object.keys(WIDGET_ICON_ACCEPT).includes(mime)) {
    return "Use a PNG or SVG image";
  }
  if (file.size <= 0) {
    return "File is empty";
  }
  if (file.size > WIDGET_ICON_MAX_BYTES) {
    return "Icon must be 1 MB or smaller";
  }
  return null;
}
