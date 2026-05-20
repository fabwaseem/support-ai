import { Module } from '@nestjs/common';
import { OpenAIModule } from '../openai/openai.module';
import { RagService } from './rag.service';

@Module({
  imports: [OpenAIModule],
  providers: [RagService],
  exports: [RagService],
})
export class RagModule {}
