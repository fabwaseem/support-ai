import { IsInt, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

export class AttachmentRefDto {
  @IsString()
  @MinLength(1)
  @MaxLength(512)
  storageKey!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(255)
  fileName!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(128)
  mimeType!: string;

  @IsInt()
  @Min(1)
  @Max(15 * 1024 * 1024)
  fileSize!: number;
}
