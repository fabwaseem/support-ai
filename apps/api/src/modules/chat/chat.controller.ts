import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { WidgetThrottleGuard } from '../../common/guards/widget-throttle.guard';
import { ChatService } from './chat.service';
import { ChatMessageDto } from './dto/chat-message.dto';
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
