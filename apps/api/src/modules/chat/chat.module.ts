import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { OpenAIModule } from '../openai/openai.module';
import { StorageModule } from '../storage/storage.module';
import { PublicCorsMiddleware } from '../../common/middleware/public-cors.middleware';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';

@Module({
  imports: [OpenAIModule, StorageModule],
  controllers: [ChatController],
  providers: [ChatService],
})
export class ChatModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(PublicCorsMiddleware).forRoutes(ChatController);
  }
}
