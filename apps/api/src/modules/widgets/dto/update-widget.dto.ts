import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsHexColor,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { IsHostname } from '../../../common/validators/is-hostname.validator';
import { AIModel, WidgetFontFamily, WidgetPosition } from './create-widget.dto';

export class UpdateWidgetDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(40)
  botName?: string;

  @IsOptional()
  @ValidateIf((_object, value) => value !== null)
  @IsUrl({ require_protocol: true })
  botAvatarUrl?: string | null;

  @IsOptional()
  @ValidateIf((_object, value) => value !== null)
  @IsUrl({ require_protocol: true })
  launcherIconUrl?: string | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(24)
  @Max(72)
  botAvatarSize?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(16)
  @Max(44)
  launcherIconSize?: number;

  @IsOptional()
  @IsHexColor()
  brandColor?: string;

  @IsOptional()
  @IsEnum(WidgetPosition)
  position?: WidgetPosition;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  welcomeMessage?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  placeholder?: string;

  @IsOptional()
  @ValidateIf((_object, value) => value != null && value !== '')
  @IsString()
  @MinLength(10)
  @MaxLength(4000)
  systemPrompt?: string | null;

  @IsOptional()
  @IsEnum(AIModel)
  model?: AIModel;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(1)
  temperature?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(256)
  @Max(2048)
  maxTokens?: number;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsHostname({ each: true })
  allowedOrigins?: string[];

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(8000)
  businessContext?: string;

  @IsOptional()
  @IsBoolean()
  ragEnabled?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  ragTopK?: number;

  @IsOptional()
  @IsEnum(WidgetFontFamily)
  fontFamily?: WidgetFontFamily;

  @IsOptional()
  @IsString()
  @MaxLength(8000)
  customCss?: string;
}
