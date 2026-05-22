import { IsOptional, IsString } from 'class-validator';

export class RemoveCompanyLogoDto {
  @IsOptional()
  @IsString()
  companyId?: string;
}
