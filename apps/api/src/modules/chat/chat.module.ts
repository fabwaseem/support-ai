import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { OpenAIModule } from '../openai/openai.module';
import { RagModule } from '../rag/rag.module';
import { StorageModule } from '../storage/storage.module';
import { PublicCorsMiddleware } from '../../common/middleware/public-cors.middleware';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';
import { VisitorTokenService } from './visitor-token.service';

@Module({
  imports: [OpenAIModule, StorageModule, RagModule],
  controllers: [ChatController],
  providers: [ChatService, VisitorTokenService],
})
export class ChatModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(PublicCorsMiddleware).forRoutes(ChatController);
  }
}
