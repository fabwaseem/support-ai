import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class InitVisitorSessionDto {
  @IsString()
  @MinLength(1)
  widgetPublicKey!: string;

  /** Previously issued signed visitor token (refresh / resume). */
  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(2048)
  visitorToken?: string;
}
