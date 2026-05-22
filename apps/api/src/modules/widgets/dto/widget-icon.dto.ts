import { IsIn, IsInt, IsString, Max, Min } from 'class-validator';
import { WIDGET_ICON_MAX_BYTES } from '../../storage/file-policy';

export class PresignWidgetIconDto {
  @IsIn(['bot-avatar', 'launcher-icon'])
  asset!: 'bot-avatar' | 'launcher-icon';

  @IsString()
  fileName!: string;

  @IsString()
  mimeType!: string;

  @IsInt()
  @Min(1)
  @Max(WIDGET_ICON_MAX_BYTES)
  fileSize!: number;
}

export class ConfirmWidgetIconDto {
  @IsIn(['bot-avatar', 'launcher-icon'])
  asset!: 'bot-avatar' | 'launcher-icon';

  @IsString()
  storageKey!: string;
}

export class RemoveWidgetIconDto {
  @IsIn(['bot-avatar', 'launcher-icon'])
  asset!: 'bot-avatar' | 'launcher-icon';
}
