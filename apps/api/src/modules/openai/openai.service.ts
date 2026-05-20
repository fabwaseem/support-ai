import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { AppConfig } from "../../config/configuration";

@Injectable()
export class OpenAIService {
  constructor(private readonly config: ConfigService<AppConfig, true>) {}
}
