import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateKnowledgeUploadDto {
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  storageKey!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(120)
  fileName!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(120)
  mimeType!: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title?: string;
}
