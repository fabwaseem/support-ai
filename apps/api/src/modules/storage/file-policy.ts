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
  'text/csv',
  'application/csv',
  'application/json',
  'text/json',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const KNOWLEDGE_DOCUMENT_EXTENSIONS = new Set([
  '.pdf',
  '.txt',
  '.docx',
  '.csv',
  '.json',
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

/** Widget launcher + bot avatar icons */
export const WIDGET_ICON_MIMES = new Set(['image/png', 'image/svg+xml']);

export const WIDGET_ICON_MAX_BYTES = 1024 * 1024;

export type WidgetIconAssetFolder = 'bot-avatars' | 'launcher-icons';

export function classifyMime(mimeType: string): FileKind | null {
  const normalized = mimeType.toLowerCase().trim();
  if (IMAGE_MIMES.has(normalized)) return 'image';
  if (DOCUMENT_MIMES.has(normalized)) return 'document';
  return null;
}

export function classifyKnowledgeDocument(
  fileName: string,
  mimeType: string,
): FileKind | null {
  const kind = classifyMime(mimeType);
  if (kind === 'document') return 'document';

  const dot = fileName.lastIndexOf('.');
  if (dot === -1) return null;

  const ext = fileName.slice(dot).toLowerCase();
  return KNOWLEDGE_DOCUMENT_EXTENSIONS.has(ext) ? 'document' : null;
}

export function maxBytesForKind(kind: FileKind): number {
  return kind === 'image' ? IMAGE_MAX : DOCUMENT_MAX;
}

export function sanitizeFileName(name: string): string {
  const base = name.replace(/[/\\]/g, '_').replace(/\.\./g, '_').trim();
  const safe = base.replace(/[^\w.\-() ]+/g, '_').slice(0, 120);
  return safe.length > 0 ? safe : 'file';
}
