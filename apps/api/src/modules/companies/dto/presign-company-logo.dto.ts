import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { LOGO_MAX_BYTES } from '../../storage/file-policy';

export class PresignCompanyLogoDto {
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  fileName!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(64)
  mimeType!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(LOGO_MAX_BYTES)
  fileSize!: number;

  @IsOptional()
  @IsString()
  @MinLength(1)
  companyId?: string;

  /** Stage under owner pending path (create-company before a row exists). */
  @IsOptional()
  @IsBoolean()
  pending?: boolean;
}
