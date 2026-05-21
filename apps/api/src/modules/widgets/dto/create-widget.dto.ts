import {
  IsEnum,
  IsHexColor,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export enum WidgetPosition {
  BottomRight = 'bottom-right',
  BottomLeft = 'bottom-left',
}

export enum AIModel {
  GPT4OMini = 'gpt-4o-mini',
  GPT4O = 'gpt-4o',
  GPT35 = 'gpt-3.5-turbo',
}

export enum WidgetFontFamily {
  Inter = 'inter',
  System = 'system',
  Roboto = 'roboto',
  OpenSans = 'open-sans',
  Lato = 'lato',
  Poppins = 'poppins',
  Merriweather = 'merriweather',
  Georgia = 'georgia',
  DmSans = 'dm-sans',
}

export class CreateWidgetDto {
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(500)
  welcomeMessage!: string;

  @IsHexColor()
  brandColor!: string;

  @IsEnum(WidgetPosition)
  position!: WidgetPosition;

  @IsEnum(AIModel)
  model!: AIModel;

  @IsString()
  @MinLength(10)
  @MaxLength(4000)
  systemPrompt!: string;
}
