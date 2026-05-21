import {
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateCompanyDto {
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name!: string;

  @IsOptional()
  @IsUrl({ require_protocol: false, require_tld: false })
  websiteUrl?: string;

  @IsOptional()
  @IsUrl({ require_protocol: false, require_tld: false })
  logoUrl?: string;
}
