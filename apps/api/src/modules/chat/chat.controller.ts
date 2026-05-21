import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Post,
  Query,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { WidgetThrottleGuard } from '../../common/guards/widget-throttle.guard';
import { ChatService } from './chat.service';
import { ChatMessageDto } from './dto/chat-message.dto';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { PresignUploadDto } from './dto/presign-upload.dto';

@ApiTags('chat')
@Controller('chat')
@Public()
export class ChatController {
  constructor(private readonly chat: ChatService) {}

  @Get('widget/:publicKey')
  getConfig(@Param('publicKey') publicKey: string) {
    return this.chat.getWidgetConfig(publicKey);
  }

  @Get('visitor/:publicKey/:sessionId/conversations')
  listConversations(
    @Param('publicKey') publicKey: string,
    @Param('sessionId') sessionId: string,
  ) {
    return this.chat.listConversations(publicKey, sessionId);
  }

  @Post('conversations')
  createConversation(
    @Body() dto: CreateConversationDto,
    @Headers('origin') origin: string | undefined,
    @Headers('user-agent') userAgent: string | undefined,
  ) {
    return this.chat.createConversation(
      dto.widgetPublicKey,
      dto.sessionId,
      origin ?? null,
      userAgent ?? null,
    );
  }

  @Get('conversation/:publicKey/:conversationId')
  getConversation(
    @Param('publicKey') publicKey: string,
    @Param('conversationId') conversationId: string,
    @Query('sessionId') sessionId: string,
  ) {
    return this.chat.getConversation(publicKey, conversationId, sessionId);
  }

  @Get('conversation/:publicKey/:conversationId/transcript')
  downloadTranscript(
    @Param('publicKey') publicKey: string,
    @Param('conversationId') conversationId: string,
    @Query('sessionId') sessionId: string,
  ): Promise<StreamableFile> {
    return this.chat.exportTranscript(publicKey, conversationId, sessionId).then(
      ({ body, filename }) =>
        new StreamableFile(Buffer.from(body, 'utf-8'), {
          type: 'text/plain; charset=utf-8',
          disposition: `attachment; filename="${filename}"`,
        }),
    );
  }

  @Post('upload/presign')
  @UseGuards(WidgetThrottleGuard)
  presignUpload(
    @Body() dto: PresignUploadDto,
    @Headers('origin') origin: string | undefined,
  ) {
    return this.chat.presignUpload(dto, origin ?? null);
  }

  @Post('message')
  @UseGuards(WidgetThrottleGuard)
  sendMessage(
    @Body() dto: ChatMessageDto,
    @Headers('origin') origin: string | undefined,
    @Headers('user-agent') userAgent: string | undefined,
  ) {
    return this.chat.sendMessage(dto, origin ?? null, userAgent ?? null);
  }

  @Get('session/:publicKey/:sessionId')
  getSession(
    @Param('publicKey') publicKey: string,
    @Param('sessionId') sessionId: string,
  ) {
    return this.chat.getSession(publicKey, sessionId);
  }
}
