import { Global, Module } from '@nestjs/common';
import { DocumentExtractorService } from './document-extractor.service';
import { StorageService } from './storage.service';

@Global()
@Module({
  providers: [StorageService, DocumentExtractorService],
  exports: [StorageService, DocumentExtractorService],
})
export class StorageModule {}
