export type FileKind = 'image' | 'document';

const IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
]);

const DOCUMENT_MIMES = new Set([
  'application/pdf',
  'text/plain',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const IMAGE_MAX = 5 * 1024 * 1024;
const DOCUMENT_MAX = 15 * 1024 * 1024;

/** Company logos — images only, smaller limit */
export const LOGO_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export const LOGO_MAX_BYTES = 2 * 1024 * 1024;

export function classifyMime(mimeType: string): FileKind | null {
  const normalized = mimeType.toLowerCase().trim();
  if (IMAGE_MIMES.has(normalized)) return 'image';
  if (DOCUMENT_MIMES.has(normalized)) return 'document';
  return null;
}

export function maxBytesForKind(kind: FileKind): number {
  return kind === 'image' ? IMAGE_MAX : DOCUMENT_MAX;
}

export function sanitizeFileName(name: string): string {
  const base = name.replace(/[/\\]/g, '_').replace(/\.\./g, '_').trim();
  const safe = base.replace(/[^\w.\-() ]+/g, '_').slice(0, 120);
  return safe.length > 0 ? safe : 'file';
}
