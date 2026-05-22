import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../auth/auth.service';
import { CreateWidgetDto } from './dto/create-widget.dto';
import { UpdateWidgetDto } from './dto/update-widget.dto';
import {
  ConfirmWidgetIconDto,
  PresignWidgetIconDto,
  RemoveWidgetIconDto,
} from './dto/widget-icon.dto';
import { VerifyInstallDto } from './dto/verify-install.dto';
import { WidgetsService } from './widgets.service';

@ApiTags('widgets')
@Controller()
export class WidgetsController {
  constructor(private readonly widgets: WidgetsService) {}

  @Get('widgets')
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.widgets.listForSelected(user.id);
  }

  @Post('widgets')
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateWidgetDto,
  ) {
    return this.widgets.createForSelected(user.id, dto);
  }

  @Get('widgets/:id')
  findOne(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.widgets.findById(user.id, id);
  }

  @Patch('widgets/:id')
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateWidgetDto,
  ) {
    return this.widgets.update(user.id, id, dto);
  }

  @Post('widgets/:id/icons/presign')
  presignIcon(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: PresignWidgetIconDto,
  ) {
    return this.widgets.presignIcon(user.id, id, dto);
  }

  @Post('widgets/:id/icons/confirm')
  confirmIcon(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: ConfirmWidgetIconDto,
  ) {
    return this.widgets.confirmIcon(user.id, id, dto);
  }

  @Delete('widgets/:id/icons')
  removeIcon(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: RemoveWidgetIconDto,
  ) {
    return this.widgets.removeIcon(user.id, id, dto.asset);
  }

  @Delete('widgets/:id')
  remove(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.widgets.remove(user.id, id);
  }

  @Post('widgets/:id/verify')
  @Throttle({ default: { ttl: 60_000, limit: 5 } })
  verify(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: VerifyInstallDto,
  ) {
    return this.widgets.verifyInstall(user.id, id, dto.url);
  }
}
