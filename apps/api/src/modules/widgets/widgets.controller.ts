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
import { VerifyInstallDto } from './dto/verify-install.dto';
import { WidgetsService } from './widgets.service';

@ApiTags('widgets')
@Controller()
export class WidgetsController {
  constructor(private readonly widgets: WidgetsService) {}

  @Get('companies/:companyId/widgets')
  list(
    @CurrentUser() user: AuthenticatedUser,
    @Param('companyId') companyId: string,
  ) {
    return this.widgets.listByCompany(user.id, companyId);
  }

  @Post('companies/:companyId/widgets')
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Param('companyId') companyId: string,
    @Body() dto: CreateWidgetDto,
  ) {
    return this.widgets.create(user.id, companyId, dto);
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
