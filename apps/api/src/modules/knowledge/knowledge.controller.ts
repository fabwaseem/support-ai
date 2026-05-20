import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../auth/auth.service';
import { CreateKnowledgeTextDto } from './dto/create-knowledge-text.dto';
import { CreateKnowledgeUploadDto } from './dto/create-knowledge-upload.dto';
import { PresignKnowledgeDto } from './dto/presign-knowledge.dto';
import { KnowledgeService } from './knowledge.service';

@ApiTags('knowledge')
@Controller('widgets/:widgetId/knowledge')
export class KnowledgeController {
  constructor(private readonly knowledge: KnowledgeService) {}

  @Get()
  list(
    @CurrentUser() user: AuthenticatedUser,
    @Param('widgetId') widgetId: string,
  ) {
    return this.knowledge.list(user.id, widgetId);
  }

  @Get(':docId/content')
  content(
    @CurrentUser() user: AuthenticatedUser,
    @Param('widgetId') widgetId: string,
    @Param('docId') docId: string,
  ) {
    return this.knowledge.getContent(user.id, widgetId, docId);
  }

  @Get(':docId')
  findOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('widgetId') widgetId: string,
    @Param('docId') docId: string,
  ) {
    return this.knowledge.findOne(user.id, widgetId, docId);
  }

  @Post('presign')
  presign(
    @CurrentUser() user: AuthenticatedUser,
    @Param('widgetId') widgetId: string,
    @Body() dto: PresignKnowledgeDto,
  ) {
    return this.knowledge.presign(user.id, widgetId, dto);
  }

  @Post('upload')
  createUpload(
    @CurrentUser() user: AuthenticatedUser,
    @Param('widgetId') widgetId: string,
    @Body() dto: CreateKnowledgeUploadDto,
  ) {
    return this.knowledge.createFromUpload(user.id, widgetId, dto);
  }

  @Post('text')
  createText(
    @CurrentUser() user: AuthenticatedUser,
    @Param('widgetId') widgetId: string,
    @Body() dto: CreateKnowledgeTextDto,
  ) {
    return this.knowledge.createFromText(user.id, widgetId, dto);
  }

  @Post(':docId/reindex')
  reindex(
    @CurrentUser() user: AuthenticatedUser,
    @Param('widgetId') widgetId: string,
    @Param('docId') docId: string,
  ) {
    return this.knowledge.reindex(user.id, widgetId, docId);
  }

  @Delete(':docId')
  remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param('widgetId') widgetId: string,
    @Param('docId') docId: string,
  ) {
    return this.knowledge.remove(user.id, widgetId, docId);
  }
}
