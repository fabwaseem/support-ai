import { Controller } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { ConversationsService } from "./conversations.service";

@ApiTags("conversations")
@Controller()
export class ConversationsController {
  constructor(private readonly conversations: ConversationsService) {}
}
