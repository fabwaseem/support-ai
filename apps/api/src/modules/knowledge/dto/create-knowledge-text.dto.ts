import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateKnowledgeTextDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title!: string;

  @IsString()
  @MinLength(20)
  @MaxLength(200_000)
  content!: string;
}
