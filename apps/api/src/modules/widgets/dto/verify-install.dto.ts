import { IsUrl } from 'class-validator';

export class VerifyInstallDto {
  @IsUrl({ require_protocol: true })
  url!: string;
}
