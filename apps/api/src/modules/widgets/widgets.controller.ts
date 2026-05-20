import { Controller } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { WidgetsService } from "./widgets.service";

@ApiTags("widgets")
@Controller()
export class WidgetsController {
  constructor(private readonly widgets: WidgetsService) {}
}
