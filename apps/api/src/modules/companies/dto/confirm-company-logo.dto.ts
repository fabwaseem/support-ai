import { IsBoolean, IsOptional, IsString, MinLength } from 'class-validator';

export class ConfirmCompanyLogoDto {
  @IsString()
  @MinLength(1)
  storageKey!: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  companyId?: string;

  @IsOptional()
  @IsBoolean()
  pending?: boolean;
}
