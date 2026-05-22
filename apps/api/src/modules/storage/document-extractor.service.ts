import { Injectable, Logger } from '@nestjs/common';
import mammoth from 'mammoth';
import pdfParse from 'pdf-parse';
import { StorageService } from './storage.service';

const MAX_CHARS = 16_000;

@Injectable()
export class DocumentExtractorService {
  private readonly logger = new Logger(DocumentExtractorService.name);

  constructor(private readonly storage: StorageService) {}

  async extractFromStorage(
    storageKey: string,
    mimeType: string,
    fileName: string,
    options?: { forKnowledge?: boolean },
  ): Promise<string> {
    try {
      const buffer = await this.storage.getObjectBytes(storageKey);
      const text = await this.extractFromBuffer(buffer, mimeType, fileName);
      return options?.forKnowledge
        ? this.truncatePreserve(text)
        : this.truncate(text);
    } catch (err) {
      this.logger.warn(
        { err, storageKey, fileName },
        'document.extract.failed',
      );
      return `[Could not read "${fileName}". The file may be empty, encrypted, or in an unsupported format.]`;
    }
  }

  private async extractFromBuffer(
    buffer: Buffer,
    mimeType: string,
    fileName: string,
  ): Promise<string> {
    const mime = mimeType.toLowerCase();

    if (mime === 'text/plain') {
      return buffer.toString('utf8').trim();
    }

    if (
      mime === 'text/csv' ||
      mime === 'application/csv' ||
      fileName.toLowerCase().endsWith('.csv')
    ) {
      return buffer.toString('utf8').trim();
    }

    if (
      mime === 'application/json' ||
      mime === 'text/json' ||
      fileName.toLowerCase().endsWith('.json')
    ) {
      const raw = buffer.toString('utf8').trim();
      try {
        return JSON.stringify(JSON.parse(raw), null, 2);
      } catch {
        return raw;
      }
    }

    if (mime === 'application/pdf') {
      const parsed = await pdfParse(buffer);
      return (parsed.text ?? '').trim();
    }

    if (
      mime ===
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      fileName.toLowerCase().endsWith('.docx')
    ) {
      const result = await mammoth.extractRawText({ buffer });
      return (result.value ?? '').trim();
    }

    if (mime === 'application/msword') {
      return `[Legacy .doc format is not supported. Please upload PDF, DOCX, TXT, CSV, or JSON for "${fileName}".]`;
    }

    return `[Unsupported document type for "${fileName}".]`;
  }

  private truncate(text: string): string {
    const trimmed = text.replace(/\s+/g, ' ').trim();
    if (trimmed.length <= MAX_CHARS) return trimmed;
    return `${trimmed.slice(0, MAX_CHARS)}\n\n[Document truncated due to length.]`;
  }

  private truncatePreserve(text: string): string {
    const trimmed = text.replace(/\r\n/g, '\n').trim();
    if (trimmed.length <= MAX_CHARS) return trimmed;
    return `${trimmed.slice(0, MAX_CHARS)}\n\n[Document truncated due to length.]`;
  }
}
