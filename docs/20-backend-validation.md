# 20 – Backend: Validation

## Goal

Validate **every** request payload before it reaches a service. Reject unknown fields. Coerce types. Produce friendly errors.

We use Nest's built-in `ValidationPipe` together with `class-validator` + `class-transformer`.

## Global pipe

Already wired in `main.ts` (step 14):

```ts
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,             // strip unknown fields
    forbidNonWhitelisted: true,  // 400 if unknown fields present
    transform: true,             // turn plain objects into DTO classes
    transformOptions: { enableImplicitConversion: true },
  }),
);
```

This applies to **body, query, and route params** through DTO classes.

## Writing a DTO

Convention: one file per DTO, in `<module>/dto/`.

```ts
// modules/companies/dto/create-company.dto.ts
import { IsOptional, IsString, IsUrl, MaxLength, MinLength } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreateCompanyDto {
  @ApiProperty({ example: "Acme" })
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl()
  websiteUrl?: string;
}
```

### Use in controller

```ts
@Post()
async create(@CurrentUser() user: { id: string }, @Body() dto: CreateCompanyDto) {
  return this.companiesService.create(user.id, dto);
}
```

That's it. Validation, type coercion, and Swagger docs come for free.

## Common decorators we'll use

| Decorator | Purpose |
|---|---|
| `@IsString()`, `@IsEmail()`, `@IsUrl()`, `@IsUUID()` | Basic types |
| `@IsInt()`, `@IsNumber()`, `@Min()`, `@Max()` | Numbers |
| `@IsBoolean()` | Booleans |
| `@IsEnum(MyEnum)` | Enum |
| `@IsOptional()` | Combine with others |
| `@IsArray()`, `@ArrayMaxSize()` | Arrays |
| `@IsHexColor()` | Brand color |
| `@MinLength()`, `@MaxLength()` | String length |
| `@Matches(/regex/)` | Custom regex (e.g. hostname) |
| `@Type(() => Number)` | Coerce query param to number |
| `@Transform(({ value }) => value.trim())` | Custom transform |

## Coercion in query params

Query strings are always strings. Use `enableImplicitConversion: true` (we did) so `@IsInt()` will accept `"5"` and coerce to `5`. For complex coercion:

```ts
export class PaginationDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt() @Min(1) @Max(100)
  limit: number = 20;

  @IsOptional()
  @Type(() => Number)
  @IsInt() @Min(0)
  offset: number = 0;
}
```

## Nested objects & arrays

Use `@ValidateNested()` + `@Type()`:

```ts
class WidgetAppearanceDto {
  @IsHexColor() brandColor!: string;
  @IsEnum(["bottom-right", "bottom-left"]) position!: string;
}

class UpdateWidgetDto {
  @ValidateNested()
  @Type(() => WidgetAppearanceDto)
  appearance!: WidgetAppearanceDto;
}
```

For our MVP we mostly use **flat DTOs** (no nesting) for simplicity.

## DTOs we'll have in MVP

| Module | DTOs |
|---|---|
| users | `UpdateUserDto` |
| companies | `CreateCompanyDto`, `UpdateCompanyDto` |
| widgets | `CreateWidgetDto`, `UpdateWidgetDto`, `VerifyInstallDto` |
| chat | `ChatMessageDto` |
| conversations | `ListConversationsQueryDto` |

> Auth-related DTOs (signup, login) don't exist on NestJS — Better Auth in Next.js owns those endpoints.

Detailed shapes are in each module's doc (steps 22–28).

## Hostname validator (custom)

`apps/api/src/common/validators/is-hostname.validator.ts`:

```ts
import { registerDecorator, ValidationOptions } from "class-validator";

export function IsHostname(options?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: "isHostname",
      target: object.constructor,
      propertyName,
      options,
      validator: {
        validate(value: unknown) {
          if (typeof value !== "string") return false;
          return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(value) && value.length <= 253;
        },
        defaultMessage() { return `${propertyName} must be a valid hostname (e.g. example.com)`; },
      },
    });
  };
}
```

Use in `UpdateWidgetDto`:

```ts
@IsArray()
@ArrayMaxSize(20)
@IsHostname({ each: true })
allowedOrigins!: string[];
```

## Sanitization

By default we don't strip HTML or other characters from text fields like `welcomeMessage` or `systemPrompt`. The widget renders messages as **plain text only** (no `innerHTML`), so XSS isn't a concern there.

For URL fields, `@IsUrl()` already filters out non-HTTP schemes (no `javascript:`).

## Validation in services

Even with DTOs validated at the HTTP layer, services should still defensively check **business invariants**:

```ts
// e.g. forbid more than 10 widgets per company on the free tier
if (await this.prisma.widget.count({ where: { companyId } }) >= 10) {
  throw new ForbiddenException({ code: "WIDGET_LIMIT", message: "Widget limit reached" });
}
```

These checks belong in the service, not the DTO.

## Acceptance criteria

- [ ] Posting unknown fields returns 400 ("property X should not exist")
- [ ] Missing required fields return 400 with `details` array
- [ ] Query params like `?limit=5` are coerced to numbers
- [ ] Widget create/update enforces hex color, enum position/model, integer maxTokens
- [ ] Allowed-origins array rejects entries like `not_a_host`

## Next

→ [21 – Security (CORS, Helmet, Throttling)](./21-backend-security.md)
