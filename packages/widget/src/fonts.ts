export type FontFamilyKey =
  | "inter"
  | "system"
  | "roboto"
  | "open-sans"
  | "lato"
  | "poppins"
  | "merriweather"
  | "georgia"
  | "dm-sans";

export const DEFAULT_FONT: FontFamilyKey = "inter";

export function normalizeFontFamily(value: string | undefined | null): FontFamilyKey {
  const key = (value ?? DEFAULT_FONT).trim().toLowerCase();
  const allowed: FontFamilyKey[] = [
    "inter",
    "system",
    "roboto",
    "open-sans",
    "lato",
    "poppins",
    "merriweather",
    "georgia",
    "dm-sans",
  ];
  return allowed.includes(key as FontFamilyKey) ? (key as FontFamilyKey) : DEFAULT_FONT;
}

export function fontStack(key: FontFamilyKey): string {
  switch (key) {
    case "system":
      return 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
    case "roboto":
      return '"Roboto", ui-sans-serif, system-ui, sans-serif';
    case "open-sans":
      return '"Open Sans", ui-sans-serif, system-ui, sans-serif';
    case "lato":
      return '"Lato", ui-sans-serif, system-ui, sans-serif';
    case "poppins":
      return '"Poppins", ui-sans-serif, system-ui, sans-serif';
    case "merriweather":
      return '"Merriweather", Georgia, serif';
    case "georgia":
      return 'Georgia, "Times New Roman", serif';
    case "dm-sans":
      return '"DM Sans", ui-sans-serif, system-ui, sans-serif';
    case "inter":
    default:
      return '"Inter", ui-sans-serif, system-ui, sans-serif';
  }
}

export function googleFontUrl(key: FontFamilyKey): string | null {
  const families: Partial<Record<FontFamilyKey, string>> = {
    inter: "Inter:wght@400;500;600;700;800",
    roboto: "Roboto:wght@400;500;600;700",
    "open-sans": "Open+Sans:wght@400;500;600;700",
    lato: "Lato:wght@400;700",
    poppins: "Poppins:wght@400;500;600;700",
    merriweather: "Merriweather:wght@400;700",
    "dm-sans": "DM+Sans:wght@400;500;600;700",
  };
  const family = families[key];
  if (!family) return null;
  return `https://fonts.googleapis.com/css2?family=${family}&display=swap`;
}
