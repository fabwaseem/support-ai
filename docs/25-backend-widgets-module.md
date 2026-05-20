# 25 – Backend: Widgets Module

## Goal

CRUD for widgets nested under companies, plus an install-verification endpoint.

## Endpoints

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/v1/companies/:companyId/widgets` | JWT | List widgets of a company |
| POST | `/v1/companies/:companyId/widgets` | JWT | Create widget |
| GET | `/v1/widgets/:id` | JWT | Get widget |
| PATCH | `/v1/widgets/:id` | JWT | Update widget |
| DELETE | `/v1/widgets/:id` | JWT | Delete |
| POST | `/v1/widgets/:id/verify` | JWT | Verify installation on a URL |

Ownership is checked via the parent `Company.ownerId`.

## DTOs

### `dto/create-widget.dto.ts`

```ts
import {
  ArrayMaxSize, IsArray, IsBoolean, IsEnum, IsHexColor, IsInt,
  IsNumber, IsOptional, IsString, IsUrl, Max, MaxLength,
  Min, MinLength,
} from "class-validator";
import { IsHostname } from "../../../common/validators/is-hostname.validator";

export enum WidgetPosition { BottomRight = "bottom-right", BottomLeft = "bottom-left" }
export enum AIModel {
  GPT4OMini = "gpt-4o-mini",
  GPT4O = "gpt-4o",
  GPT35 = "gpt-3.5-turbo",
}

export class CreateWidgetDto {
  @IsString() @MinLength(2) @MaxLength(80)
  name!: string;

  @IsString() @MinLength(1) @MaxLength(500)
  welcomeMessage!: string;

  @IsHexColor()
  brandColor!: string;

  @IsEnum(WidgetPosition)
  position!: WidgetPosition;

  @IsEnum(AIModel)
  model!: AIModel;

  @IsString() @MinLength(10) @MaxLength(4000)
  systemPrompt!: string;
}
```

### `dto/update-widget.dto.ts`

```ts
import {
  ArrayMaxSize, IsArray, IsBoolean, IsEnum, IsHexColor, IsInt,
  IsNumber, IsOptional, IsString, IsUrl, Max, MaxLength,
  Min, MinLength,
} from "class-validator";
import { AIModel, WidgetPosition } from "./create-widget.dto";
import { IsHostname } from "../../../common/validators/is-hostname.validator";

export class UpdateWidgetDto {
  @IsOptional() @IsString() @MinLength(2) @MaxLength(80) name?: string;
  @IsOptional() @IsString() @MinLength(1) @MaxLength(40) botName?: string;
  @IsOptional() @IsUrl() botAvatarUrl?: string | null;
  @IsOptional() @IsHexColor() brandColor?: string;
  @IsOptional() @IsEnum(WidgetPosition) position?: WidgetPosition;
  @IsOptional() @IsString() @MinLength(1) @MaxLength(500) welcomeMessage?: string;
  @IsOptional() @IsString() @MinLength(1) @MaxLength(80) placeholder?: string;
  @IsOptional() @IsString() @MinLength(10) @MaxLength(4000) systemPrompt?: string;
  @IsOptional() @IsEnum(AIModel) model?: AIModel;
  @IsOptional() @IsNumber() @Min(0) @Max(1) temperature?: number;
  @IsOptional() @IsInt() @Min(256) @Max(2048) maxTokens?: number;
  @IsOptional() @IsArray() @ArrayMaxSize(20) @IsHostname({ each: true }) allowedOrigins?: string[];
  @IsOptional() @IsBoolean() isActive?: boolean;
}
```

### `dto/verify-install.dto.ts`

```ts
import { IsUrl } from "class-validator";
export class VerifyInstallDto {
  @IsUrl({ require_protocol: true })
  url!: string;
}
```

## Service

```ts
import { Injectable, NotFoundException, ForbiddenException } from "@nestjs/common";
import { nanoid } from "nanoid";
import { PrismaService } from "../../prisma/prisma.service";
import { CreateWidgetDto, AIModel, WidgetPosition } from "./dto/create-widget.dto";
import { UpdateWidgetDto } from "./dto/update-widget.dto";

@Injectable()
export class WidgetsService {
  constructor(private prisma: PrismaService) {}

  async listByCompany(ownerId: string, companyId: string) {
    await this.assertCompanyOwned(ownerId, companyId);
    return this.prisma.widget.findMany({
      where: { companyId },
      orderBy: { createdAt: "desc" },
    });
  }

  async create(ownerId: string, companyId: string, dto: CreateWidgetDto) {
    await this.assertCompanyOwned(ownerId, companyId);
    return this.prisma.widget.create({
      data: {
        companyId,
        publicKey: nanoid(24),
        name: dto.name,
        welcomeMessage: dto.welcomeMessage,
        brandColor: dto.brandColor,
        position: this.mapPosition(dto.position),
        model: this.mapModel(dto.model),
        systemPrompt: dto.systemPrompt,
      },
    });
  }

  async findById(ownerId: string, id: string) {
    const widget = await this.prisma.widget.findFirst({
      where: { id, company: { ownerId } },
    });
    if (!widget) throw new NotFoundException({ code: "WIDGET_NOT_FOUND", message: "Widget not found" });
    return widget;
  }

  async update(ownerId: string, id: string, dto: UpdateWidgetDto) {
    await this.findById(ownerId, id); // ownership check

    const data: Record<string, unknown> = { ...dto };
    if (dto.position) data.position = this.mapPosition(dto.position);
    if (dto.model) data.model = this.mapModel(dto.model);

    return this.prisma.widget.update({ where: { id }, data });
  }

  async remove(ownerId: string, id: string) {
    await this.findById(ownerId, id);
    await this.prisma.widget.delete({ where: { id } });
    return { ok: true };
  }

  async verifyInstall(ownerId: string, id: string, url: string) {
    const widget = await this.findById(ownerId, id);

    // Guard against SSRF on private addresses
    const parsed = new URL(url);
    if (!["http:", "https:"].includes(parsed.protocol)) {
      throw new ForbiddenException({ code: "INVALID_URL", message: "Only http/https URLs allowed" });
    }
    if (/^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.0\.0\.0)/.test(parsed.hostname)) {
      throw new ForbiddenException({ code: "PRIVATE_URL_NOT_ALLOWED", message: "Cannot verify against private addresses" });
    }

    try {
      const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(8000) });
      const html = await res.text();
      const installed =
        html.includes("widget.js") &&
        html.includes(`data-widget-id="${widget.publicKey}"`);
      return { installed, finalUrl: res.url, statusCode: res.status };
    } catch (e) {
      return { installed: false, error: "FETCH_FAILED" };
    }
  }

  private async assertCompanyOwned(ownerId: string, companyId: string) {
    const company = await this.prisma.company.findFirst({
      where: { id: companyId, ownerId },
      select: { id: true },
    });
    if (!company) throw new NotFoundException({ code: "COMPANY_NOT_FOUND", message: "Company not found" });
  }

  private mapPosition(p: WidgetPosition) {
    return p === WidgetPosition.BottomLeft ? "bottom_left" : "bottom_right";
  }
  private mapModel(m: AIModel) {
    return m === AIModel.GPT4O ? "gpt_4o" : m === AIModel.GPT35 ? "gpt_3_5_turbo" : "gpt_4o_mini";
  }
}
```

> We use `nanoid(24)` for `publicKey`. Install via `pnpm --filter api add nanoid`.

## Controller

```ts
import { Body, Controller, Delete, Get, Param, Patch, Post } from "@nestjs/common";
import { WidgetsService } from "./widgets.service";
import { CreateWidgetDto } from "./dto/create-widget.dto";
import { UpdateWidgetDto } from "./dto/update-widget.dto";
import { VerifyInstallDto } from "./dto/verify-install.dto";
import { CurrentUser } from "../../common/decorators/current-user.decorator";

@Controller({ version: "1" })
export class WidgetsController {
  constructor(private readonly widgets: WidgetsService) {}

  @Get("companies/:companyId/widgets")
  list(@CurrentUser() user: { id: string }, @Param("companyId") companyId: string) {
    return this.widgets.listByCompany(user.id, companyId);
  }

  @Post("companies/:companyId/widgets")
  create(@CurrentUser() user: { id: string }, @Param("companyId") companyId: string, @Body() dto: CreateWidgetDto) {
    return this.widgets.create(user.id, companyId, dto);
  }

  @Get("widgets/:id")
  findOne(@CurrentUser() user: { id: string }, @Param("id") id: string) {
    return this.widgets.findById(user.id, id);
  }

  @Patch("widgets/:id")
  update(@CurrentUser() user: { id: string }, @Param("id") id: string, @Body() dto: UpdateWidgetDto) {
    return this.widgets.update(user.id, id, dto);
  }

  @Delete("widgets/:id")
  remove(@CurrentUser() user: { id: string }, @Param("id") id: string) {
    return this.widgets.remove(user.id, id);
  }

  @Post("widgets/:id/verify")
  verify(@CurrentUser() user: { id: string }, @Param("id") id: string, @Body() dto: VerifyInstallDto) {
    return this.widgets.verifyInstall(user.id, id, dto.url);
  }
}
```

## Module

```ts
import { Module } from "@nestjs/common";
import { WidgetsController } from "./widgets.controller";
import { WidgetsService } from "./widgets.service";

@Module({
  controllers: [WidgetsController],
  providers: [WidgetsService],
  exports: [WidgetsService],
})
export class WidgetsModule {}
```

## Acceptance criteria

- [ ] Creating a widget generates a unique `publicKey`
- [ ] Listing widgets only returns those of companies the user owns
- [ ] Toggling `isActive` works and is reflected in widget responses
- [ ] Updating origin list rejects invalid hostnames
- [ ] Verify-install detects the script tag and returns `{ installed: true }`
- [ ] Verify-install refuses private/localhost URLs (SSRF guard)

## Next

→ [26 – OpenAI Integration](./26-backend-openai-integration.md)
