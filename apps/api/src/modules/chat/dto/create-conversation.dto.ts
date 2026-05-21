import { IsString, MinLength } from 'class-validator';

export class CreateConversationDto {
  @IsString()
  @MinLength(1)
  widgetPublicKey!: string;

  /** Browser visitor id (stored client-side). */
  @IsString()
  @MinLength(1)
  sessionId!: string;
}
