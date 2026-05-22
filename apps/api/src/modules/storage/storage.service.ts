import {
  BadRequestException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { createHash } from 'node:crypto';
import { nanoid } from 'nanoid';
import type { AppConfig } from '../../config/configuration';
import {
  classifyKnowledgeDocument,
  classifyMime,
  LOGO_MAX_BYTES,
  LOGO_MIMES,
  maxBytesForKind,
  sanitizeFileName,
  type FileKind,
  type WidgetIconAssetFolder,
  WIDGET_ICON_MAX_BYTES,
  WIDGET_ICON_MIMES,
} from './file-policy';

export type PresignResult = {
  uploadUrl: string;
  storageKey: string;
  kind: FileKind;
  mimeType: string;
  fileName: string;
  fileSize: number;
  expiresIn: number;
};

@Injectable()
export class StorageService {
  private readonly client: S3Client | null;
  private readonly bucket: string | null;
  private readonly publicBase: string | null;
  private readonly uploadExpiresSec = 300;
  private readonly readExpiresSec = 86_400;

  constructor(config: ConfigService<AppConfig, true>) {
    const s3 = config.get('s3', { infer: true });
    if (!s3.enabled) {
      this.client = null;
      this.bucket = null;
      this.publicBase = null;
      return;
    }

    this.bucket = s3.bucket;
    this.publicBase = s3.publicUrl ?? null;
    this.client = new S3Client({
      region: s3.region,
      endpoint: s3.endpoint,
      forcePathStyle: s3.forcePathStyle,
      credentials: {
        accessKeyId: s3.accessKeyId,
        secretAccessKey: s3.secretAccessKey,
      },
    });
  }

  assertEnabled(): void {
    if (!this.client || !this.bucket) {
      throw new ServiceUnavailableException({
        code: 'STORAGE_NOT_CONFIGURED',
        message: 'File uploads are not configured on this server',
      });
    }
  }

  validateUpload(fileName: string, mimeType: string, fileSize: number): FileKind {
    const kind = classifyMime(mimeType);
    if (!kind) {
      throw new BadRequestException({
        code: 'FILE_TYPE_NOT_ALLOWED',
        message: 'File type is not supported',
      });
    }
    const max = maxBytesForKind(kind);
    if (fileSize <= 0 || fileSize > max) {
      throw new BadRequestException({
        code: 'FILE_TOO_LARGE',
        message: `File exceeds maximum size (${Math.round(max / (1024 * 1024))} MB)`,
      });
    }
    if (!fileName.trim()) {
      throw new BadRequestException({
        code: 'INVALID_FILE_NAME',
        message: 'File name is required',
      });
    }
    return kind;
  }

  buildStorageKey(
    widgetId: string,
    sessionId: string,
    fileName: string,
  ): string {
    const sessionHash = createHash('sha256')
      .update(sessionId)
      .digest('hex')
      .slice(0, 16);
    const safeName = sanitizeFileName(fileName);
    return `uploads/widgets/${widgetId}/sessions/${sessionHash}/${nanoid(12)}-${safeName}`;
  }

  buildKnowledgeStorageKey(widgetId: string, fileName: string): string {
    const safeName = sanitizeFileName(fileName);
    return `knowledge/widgets/${widgetId}/${nanoid(12)}-${safeName}`;
  }

  validateLogoUpload(fileName: string, mimeType: string, fileSize: number): void {
    const normalized = mimeType.toLowerCase().trim();
    if (!LOGO_MIMES.has(normalized)) {
      throw new BadRequestException({
        code: 'FILE_TYPE_NOT_ALLOWED',
        message: 'Logo must be a JPEG, PNG, or WebP image',
      });
    }
    if (fileSize <= 0 || fileSize > LOGO_MAX_BYTES) {
      throw new BadRequestException({
        code: 'FILE_TOO_LARGE',
        message: `Logo exceeds maximum size (${LOGO_MAX_BYTES / (1024 * 1024)} MB)`,
      });
    }
    if (!fileName.trim()) {
      throw new BadRequestException({
        code: 'INVALID_FILE_NAME',
        message: 'File name is required',
      });
    }
  }

  buildCompanyLogoStorageKey(
    ownerId: string,
    companyId: string | null,
    fileName: string,
  ): string {
    const safeName = sanitizeFileName(fileName);
    if (companyId) {
      return `uploads/companies/${companyId}/logos/${nanoid(12)}-${safeName}`;
    }
    return `uploads/companies/owners/${ownerId}/pending/${nanoid(12)}-${safeName}`;
  }

  buildWidgetIconStorageKey(
    companyId: string,
    widgetId: string,
    assetFolder: WidgetIconAssetFolder,
    fileName: string,
  ): string {
    const safeName = sanitizeFileName(fileName);
    return `uploads/companies/${companyId}/widgets/${widgetId}/${assetFolder}/${nanoid(12)}-${safeName}`;
  }

  resolveStorageKeyFromUrl(url: string | null | undefined): string | null {
    if (!url?.trim() || !this.publicBase) return null;
    const base = this.publicBase.replace(/\/+$/, '');
    const normalized = url.trim();
    if (!normalized.startsWith(`${base}/`)) return null;
    const key = normalized.slice(base.length + 1);
    return key.startsWith('uploads/companies/') ? key : null;
  }

  assertManagedCompanyStorageKey(storageKey: string): void {
    if (!storageKey.startsWith('uploads/companies/')) {
      throw new BadRequestException({
        code: 'INVALID_STORAGE_KEY',
        message: 'File is not in managed company storage',
      });
    }
  }

  async deleteObject(storageKey: string): Promise<void> {
    this.assertEnabled();
    this.assertManagedCompanyStorageKey(storageKey);
    await this.client!.send(
      new DeleteObjectCommand({
        Bucket: this.bucket!,
        Key: storageKey,
      }),
    );
  }

  async deleteObjectIfManaged(url: string | null | undefined): Promise<void> {
    const storageKey = this.resolveStorageKeyFromUrl(url);
    if (!storageKey) return;
    try {
      await this.deleteObject(storageKey);
    } catch {
      // Best-effort cleanup — do not block the user flow.
    }
  }

  validateWidgetIconUpload(
    fileName: string,
    mimeType: string,
    fileSize: number,
  ): void {
    const normalized = mimeType.toLowerCase().trim();
    if (!WIDGET_ICON_MIMES.has(normalized)) {
      throw new BadRequestException({
        code: 'FILE_TYPE_NOT_ALLOWED',
        message: 'Icon must be a PNG or SVG image',
      });
    }
    if (fileSize <= 0 || fileSize > WIDGET_ICON_MAX_BYTES) {
      throw new BadRequestException({
        code: 'FILE_TOO_LARGE',
        message: `Icon exceeds maximum size (${WIDGET_ICON_MAX_BYTES / (1024 * 1024)} MB)`,
      });
    }
    if (!fileName.trim()) {
      throw new BadRequestException({
        code: 'INVALID_FILE_NAME',
        message: 'File name is required',
      });
    }
  }

  assertWidgetIconKeyScope(
    storageKey: string,
    companyId: string,
    widgetId: string,
    assetFolder: WidgetIconAssetFolder,
  ): void {
    const prefix = `uploads/companies/${companyId}/widgets/${widgetId}/${assetFolder}/`;
    if (!storageKey.startsWith(prefix)) {
      throw new BadRequestException({
        code: 'INVALID_STORAGE_KEY',
        message: 'Icon file does not belong to this widget',
      });
    }
  }

  async createPresignedWidgetIconUpload(input: {
    companyId: string;
    widgetId: string;
    assetFolder: WidgetIconAssetFolder;
    fileName: string;
    mimeType: string;
    fileSize: number;
  }): Promise<PresignResult> {
    this.assertEnabled();
    this.validateWidgetIconUpload(
      input.fileName,
      input.mimeType,
      input.fileSize,
    );
    const storageKey = this.buildWidgetIconStorageKey(
      input.companyId,
      input.widgetId,
      input.assetFolder,
      input.fileName,
    );

    const command = new PutObjectCommand({
      Bucket: this.bucket!,
      Key: storageKey,
      ContentType: input.mimeType,
      ContentLength: input.fileSize,
    });

    const uploadUrl = await getSignedUrl(this.client!, command, {
      expiresIn: this.uploadExpiresSec,
    });

    return {
      uploadUrl,
      storageKey,
      kind: 'image',
      mimeType: input.mimeType.toLowerCase().trim(),
      fileName: sanitizeFileName(input.fileName),
      fileSize: input.fileSize,
      expiresIn: this.uploadExpiresSec,
    };
  }

  assertCompanyLogoKeyScope(
    storageKey: string,
    ownerId: string,
    companyId: string | null,
  ): void {
    if (companyId) {
      const prefix = `uploads/companies/${companyId}/logos/`;
      if (!storageKey.startsWith(prefix)) {
        throw new BadRequestException({
          code: 'INVALID_STORAGE_KEY',
          message: 'Logo file does not belong to this company',
        });
      }
      return;
    }
    const prefix = `uploads/companies/owners/${ownerId}/pending/`;
    if (!storageKey.startsWith(prefix)) {
      throw new BadRequestException({
        code: 'INVALID_STORAGE_KEY',
        message: 'Logo file does not belong to this account',
      });
    }
  }

  async createPresignedLogoUpload(input: {
    ownerId: string;
    companyId: string | null;
    fileName: string;
    mimeType: string;
    fileSize: number;
  }): Promise<PresignResult> {
    this.assertEnabled();
    this.validateLogoUpload(
      input.fileName,
      input.mimeType,
      input.fileSize,
    );
    const storageKey = this.buildCompanyLogoStorageKey(
      input.ownerId,
      input.companyId,
      input.fileName,
    );

    const command = new PutObjectCommand({
      Bucket: this.bucket!,
      Key: storageKey,
      ContentType: input.mimeType,
      ContentLength: input.fileSize,
    });

    const uploadUrl = await getSignedUrl(this.client!, command, {
      expiresIn: this.uploadExpiresSec,
    });

    return {
      uploadUrl,
      storageKey,
      kind: 'image',
      mimeType: input.mimeType.toLowerCase().trim(),
      fileName: sanitizeFileName(input.fileName),
      fileSize: input.fileSize,
      expiresIn: this.uploadExpiresSec,
    };
  }

  assertKnowledgeKeyScope(storageKey: string, widgetId: string): void {
    const prefix = `knowledge/widgets/${widgetId}/`;
    if (!storageKey.startsWith(prefix)) {
      throw new BadRequestException({
        code: 'INVALID_STORAGE_KEY',
        message: 'Knowledge file does not belong to this widget',
      });
    }
  }

  validateKnowledgeUpload(fileName: string, mimeType: string, fileSize: number): void {
    const kind = classifyKnowledgeDocument(fileName, mimeType);
    if (kind !== 'document') {
      throw new BadRequestException({
        code: 'FILE_TYPE_NOT_ALLOWED',
        message:
          'Only PDF, DOCX, TXT, CSV, and JSON files are supported for knowledge base',
      });
    }
    const max = maxBytesForKind('document');
    if (fileSize <= 0 || fileSize > max) {
      throw new BadRequestException({
        code: 'FILE_TOO_LARGE',
        message: `File exceeds maximum size (${Math.round(max / (1024 * 1024))} MB)`,
      });
    }
    if (!fileName.trim()) {
      throw new BadRequestException({
        code: 'INVALID_FILE_NAME',
        message: 'File name is required',
      });
    }
  }

  async createPresignedKnowledgeUpload(input: {
    widgetId: string;
    fileName: string;
    mimeType: string;
    fileSize: number;
  }): Promise<PresignResult> {
    this.assertEnabled();
    this.validateKnowledgeUpload(
      input.fileName,
      input.mimeType,
      input.fileSize,
    );
    const storageKey = this.buildKnowledgeStorageKey(
      input.widgetId,
      input.fileName,
    );

    const command = new PutObjectCommand({
      Bucket: this.bucket!,
      Key: storageKey,
      ContentType: input.mimeType,
      ContentLength: input.fileSize,
    });

    const uploadUrl = await getSignedUrl(this.client!, command, {
      expiresIn: this.uploadExpiresSec,
    });

    return {
      uploadUrl,
      storageKey,
      kind: 'document',
      mimeType: input.mimeType,
      fileName: sanitizeFileName(input.fileName),
      fileSize: input.fileSize,
      expiresIn: this.uploadExpiresSec,
    };
  }

  assertKeyScope(storageKey: string, widgetId: string, sessionId: string): void {
    const sessionHash = createHash('sha256')
      .update(sessionId)
      .digest('hex')
      .slice(0, 16);
    const prefix = `uploads/widgets/${widgetId}/sessions/${sessionHash}/`;
    if (!storageKey.startsWith(prefix)) {
      throw new BadRequestException({
        code: 'INVALID_STORAGE_KEY',
        message: 'Attachment does not belong to this session',
      });
    }
  }

  async createPresignedUpload(input: {
    widgetId: string;
    sessionId: string;
    fileName: string;
    mimeType: string;
    fileSize: number;
  }): Promise<PresignResult> {
    this.assertEnabled();
    const kind = this.validateUpload(
      input.fileName,
      input.mimeType,
      input.fileSize,
    );
    const storageKey = this.buildStorageKey(
      input.widgetId,
      input.sessionId,
      input.fileName,
    );

    const command = new PutObjectCommand({
      Bucket: this.bucket!,
      Key: storageKey,
      ContentType: input.mimeType,
      ContentLength: input.fileSize,
    });

    const uploadUrl = await getSignedUrl(this.client!, command, {
      expiresIn: this.uploadExpiresSec,
    });

    return {
      uploadUrl,
      storageKey,
      kind,
      mimeType: input.mimeType,
      fileName: sanitizeFileName(input.fileName),
      fileSize: input.fileSize,
      expiresIn: this.uploadExpiresSec,
    };
  }

  async assertObjectExists(storageKey: string): Promise<void> {
    this.assertEnabled();
    try {
      await this.client!.send(
        new HeadObjectCommand({
          Bucket: this.bucket!,
          Key: storageKey,
        }),
      );
    } catch {
      throw new BadRequestException({
        code: 'FILE_NOT_UPLOADED',
        message: 'File was not found in storage. Upload may have failed.',
      });
    }
  }

  async getObjectBytes(storageKey: string): Promise<Buffer> {
    this.assertEnabled();
    const res = await this.client!.send(
      new GetObjectCommand({
        Bucket: this.bucket!,
        Key: storageKey,
      }),
    );
    const body = res.Body;
    if (!body) {
      throw new BadRequestException({
        code: 'FILE_READ_FAILED',
        message: 'Could not read file from storage',
      });
    }
    const bytes = await body.transformToByteArray();
    return Buffer.from(bytes);
  }

  async getReadUrl(storageKey: string): Promise<string> {
    this.assertEnabled();
    if (this.publicBase) {
      const base = this.publicBase.replace(/\/+$/, '');
      return `${base}/${storageKey}`;
    }

    const command = new GetObjectCommand({
      Bucket: this.bucket!,
      Key: storageKey,
    });
    return getSignedUrl(this.client!, command, {
      expiresIn: this.readExpiresSec,
    });
  }
}
