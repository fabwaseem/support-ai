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
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../auth/auth.service';
import { CompaniesService } from './companies.service';
import { ConfirmCompanyLogoDto } from './dto/confirm-company-logo.dto';
import { CreateCompanyDto } from './dto/create-company.dto';
import { PresignCompanyLogoDto } from './dto/presign-company-logo.dto';
import { RemoveCompanyLogoDto } from './dto/remove-company-logo.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';

@ApiTags('companies')
@Controller('companies')
export class CompaniesController {
  constructor(private readonly companies: CompaniesService) {}

  @Get()
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.companies.list(user.id);
  }

  @Get('current')
  findCurrent(@CurrentUser() user: AuthenticatedUser) {
    return this.companies.findCurrent(user.id);
  }

  @Post('logo/presign')
  presignLogo(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: PresignCompanyLogoDto,
  ) {
    return this.companies.presignLogo(user.id, dto);
  }

  @Post('logo/confirm')
  confirmLogo(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: ConfirmCompanyLogoDto,
  ) {
    return this.companies.confirmLogo(user.id, dto);
  }

  @Delete('logo')
  removeLogo(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: RemoveCompanyLogoDto,
  ) {
    return this.companies.removeLogo(user.id, dto.companyId);
  }

  @Post()
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateCompanyDto,
  ) {
    return this.companies.create(user.id, dto);
  }

  @Post(':id/select')
  select(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.companies.select(user.id, id);
  }

  @Patch('current')
  updateCurrent(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateCompanyDto,
  ) {
    return this.companies.updateCurrent(user.id, dto);
  }

  @Get(':id')
  findOne(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.companies.findById(user.id, id);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateCompanyDto,
  ) {
    return this.companies.update(user.id, id, dto);
  }

  @Delete(':id')
  remove(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.companies.remove(user.id, id);
  }
}
