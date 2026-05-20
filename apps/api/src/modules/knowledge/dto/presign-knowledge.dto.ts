import { Type } from 'class-transformer';
import { IsInt, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

export class PresignKnowledgeDto {
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  fileName!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(120)
  mimeType!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(15 * 1024 * 1024)
  fileSize!: number;
}
