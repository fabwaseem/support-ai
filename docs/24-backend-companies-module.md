# 24 – Backend: Companies Module

## Goal

CRUD for companies. Each company belongs to exactly one user (the owner). All queries are scoped by `ownerId` for multi-tenant safety.

## Endpoints

| Method | Path | Auth | Body / Query |
|---|---|---|---|
| GET | `/v1/companies` | JWT | – |
| POST | `/v1/companies` | JWT | `CreateCompanyDto` |
| GET | `/v1/companies/:id` | JWT | – |
| PATCH | `/v1/companies/:id` | JWT | `UpdateCompanyDto` |
| DELETE | `/v1/companies/:id` | JWT | – |

## DTOs

```ts
// dto/create-company.dto.ts
import { IsOptional, IsString, IsUrl, MaxLength, MinLength } from "class-validator";

export class CreateCompanyDto {
  @IsString() @MinLength(2) @MaxLength(80)
  name!: string;

  @IsOptional() @IsUrl()
  websiteUrl?: string;

  @IsOptional() @IsUrl()
  logoUrl?: string;
}
```

```ts
// dto/update-company.dto.ts
import { PartialType } from "@nestjs/swagger";
import { CreateCompanyDto } from "./create-company.dto";

export class UpdateCompanyDto extends PartialType(CreateCompanyDto) {}
```

## Slug helper

`src/common/utils/slugify.ts`:

```ts
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}
```

## Service

```ts
import { Injectable, NotFoundException, ConflictException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { CreateCompanyDto } from "./dto/create-company.dto";
import { UpdateCompanyDto } from "./dto/update-company.dto";
import { slugify } from "../../common/utils/slugify";

@Injectable()
export class CompaniesService {
  constructor(private prisma: PrismaService) {}

  async list(ownerId: string) {
    return this.prisma.company.findMany({
      where: { ownerId },
      orderBy: { createdAt: "desc" },
      select: this.publicShape,
    });
  }

  async create(ownerId: string, dto: CreateCompanyDto) {
    const slug = await this.uniqueSlug(slugify(dto.name));
    try {
      return await this.prisma.company.create({
        data: { ...dto, ownerId, slug },
        select: this.publicShape,
      });
    } catch (e) {
      // Defensive: race on slug
      throw new ConflictException({ code: "COMPANY_SLUG_CONFLICT", message: "Slug already exists" });
    }
  }

  async findById(ownerId: string, id: string) {
    const company = await this.prisma.company.findFirst({
      where: { id, ownerId },
      select: { ...this.publicShape, _count: { select: { widgets: true } } },
    });
    if (!company) throw new NotFoundException({ code: "COMPANY_NOT_FOUND", message: "Company not found" });
    return company;
  }

  async update(ownerId: string, id: string, dto: UpdateCompanyDto) {
    await this.findById(ownerId, id); // throws if not owned

    const data: Record<string, unknown> = { ...dto };
    if (dto.name) data.slug = await this.uniqueSlug(slugify(dto.name), id);

    return this.prisma.company.update({
      where: { id },
      data,
      select: this.publicShape,
    });
  }

  async remove(ownerId: string, id: string) {
    await this.findById(ownerId, id);
    await this.prisma.company.delete({ where: { id } });
    return { ok: true };
  }

  private publicShape = {
    id: true, name: true, slug: true,
    websiteUrl: true, logoUrl: true,
    createdAt: true, updatedAt: true,
  } as const;

  private async uniqueSlug(base: string, ignoreCompanyId?: string): Promise<string> {
    let slug = base || "company";
    let i = 1;
    while (true) {
      const existing = await this.prisma.company.findFirst({
        where: { slug, ...(ignoreCompanyId ? { NOT: { id: ignoreCompanyId } } : {}) },
        select: { id: true },
      });
      if (!existing) return slug;
      i++;
      slug = `${base}-${i}`;
    }
  }
}
```

## Controller

```ts
import { Body, Controller, Delete, Get, Param, Patch, Post } from "@nestjs/common";
import { CompaniesService } from "./companies.service";
import { CreateCompanyDto } from "./dto/create-company.dto";
import { UpdateCompanyDto } from "./dto/update-company.dto";
import { CurrentUser } from "../../common/decorators/current-user.decorator";

@Controller({ path: "companies", version: "1" })
export class CompaniesController {
  constructor(private readonly companies: CompaniesService) {}

  @Get()
  list(@CurrentUser() user: { id: string }) {
    return this.companies.list(user.id);
  }

  @Post()
  create(@CurrentUser() user: { id: string }, @Body() dto: CreateCompanyDto) {
    return this.companies.create(user.id, dto);
  }

  @Get(":id")
  findOne(@CurrentUser() user: { id: string }, @Param("id") id: string) {
    return this.companies.findById(user.id, id);
  }

  @Patch(":id")
  update(@CurrentUser() user: { id: string }, @Param("id") id: string, @Body() dto: UpdateCompanyDto) {
    return this.companies.update(user.id, id, dto);
  }

  @Delete(":id")
  remove(@CurrentUser() user: { id: string }, @Param("id") id: string) {
    return this.companies.remove(user.id, id);
  }
}
```

## Module

```ts
import { Module } from "@nestjs/common";
import { CompaniesController } from "./companies.controller";
import { CompaniesService } from "./companies.service";

@Module({
  controllers: [CompaniesController],
  providers: [CompaniesService],
  exports: [CompaniesService],
})
export class CompaniesModule {}
```

## Multi-tenant safety

- Every read and write filters by `ownerId`.
- Service throws `NotFoundException` (not `ForbiddenException`) for missing OR not-owned resources. This prevents leaking IDs by status code.
- Cascade delete (`onDelete: Cascade` in Prisma) removes child widgets, conversations, messages on company delete.

## Acceptance criteria

- [ ] List returns only the user's companies
- [ ] Creating with the same name twice produces unique slugs (`acme`, `acme-2`)
- [ ] Editing requires ownership (others get 404)
- [ ] Delete cascades through widgets and conversations
- [ ] All endpoints documented in Swagger

## Next

→ [25 – Widgets Module](./25-backend-widgets-module.md)
