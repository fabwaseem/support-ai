const DEFAULT_CHUNK = 1000;
const DEFAULT_OVERLAP = 150;

export function chunkText(
  text: string,
  chunkSize = DEFAULT_CHUNK,
  overlap = DEFAULT_OVERLAP,
): string[] {
  const normalized = text.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];

  const paragraphs = normalized.split(/\n{2,}/);
  const chunks: string[] = [];
  let buffer = '';

  const flush = () => {
    const piece = buffer.trim();
    if (piece) chunks.push(piece);
    buffer = '';
  };

  for (const paragraph of paragraphs) {
    const part = paragraph.trim();
    if (!part) continue;

    if (`${buffer}\n\n${part}`.trim().length <= chunkSize) {
      buffer = buffer ? `${buffer}\n\n${part}` : part;
      continue;
    }

    if (buffer) flush();

    if (part.length <= chunkSize) {
      buffer = part;
      continue;
    }

    let start = 0;
    while (start < part.length) {
      const end = Math.min(start + chunkSize, part.length);
      chunks.push(part.slice(start, end).trim());
      if (end >= part.length) break;
      start = Math.max(0, end - overlap);
    }
  }

  flush();
  return chunks;
}
