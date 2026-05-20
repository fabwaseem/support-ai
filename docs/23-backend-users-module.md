# 23 – Backend: Users Module

## Goal

Expose endpoints for the current user to view and update their own profile **excluding password / email**, which are owned by Better Auth in Next.js.

For the MVP we only need:
- `GET /v1/users/me` — current user (mirror of `req.user`)
- `PATCH /v1/users/me` — update display name / avatar

> Password changes and email verification go through Better Auth's own endpoints (`/api/auth/change-password`, `/api/auth/update-user`). Don't duplicate them in NestJS.

## Endpoints

| Method | Path | Auth | Body |
|---|---|---|---|
| GET | `/v1/users/me` | Better Auth session | – |
| PATCH | `/v1/users/me` | Better Auth session | `UpdateUserDto` |

## DTO

```ts
// modules/users/dto/update-user.dto.ts
import { IsOptional, IsString, IsUrl, MaxLength, MinLength } from "class-validator";

export class UpdateUserDto {
  @IsOptional() @IsString() @MinLength(2) @MaxLength(80)
  name?: string;

  @IsOptional() @IsUrl()
  image?: string;
}
```

## Service

```ts
import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { UpdateUserDto } from "./dto/update-user.dto";

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, name: true, image: true, createdAt: true },
    });
    if (!user) throw new NotFoundException({ code: "USER_NOT_FOUND", message: "User not found" });
    return user;
  }

  async updateMe(id: string, dto: UpdateUserDto) {
    return this.prisma.user.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.image !== undefined && { image: dto.image }),
      },
      select: { id: true, email: true, name: true, image: true, createdAt: true },
    });
  }
}
```

## Controller

```ts
import { Body, Controller, Get, Patch } from "@nestjs/common";
import { UsersService } from "./users.service";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { UpdateUserDto } from "./dto/update-user.dto";

@Controller({ path: "users", version: "1" })
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get("me")
  me(@CurrentUser() user: { id: string }) {
    return this.users.findById(user.id);
  }

  @Patch("me")
  update(@CurrentUser() user: { id: string }, @Body() dto: UpdateUserDto) {
    return this.users.updateMe(user.id, dto);
  }
}
```

## Module

```ts
import { Module } from "@nestjs/common";
import { UsersController } from "./users.controller";
import { UsersService } from "./users.service";

@Module({
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
```

## Auth-related actions handled by Better Auth (not here)

| Action | Endpoint |
|---|---|
| Sign in (email) | `POST /api/auth/sign-in/email` |
| Sign in (Google) | `POST /api/auth/sign-in/social` |
| Sign up (email) | `POST /api/auth/sign-up/email` |
| Sign out | `POST /api/auth/sign-out` |
| Change password | `POST /api/auth/change-password` |
| Update email | `POST /api/auth/update-user` |
| Get current session | `GET  /api/auth/get-session` |

All of those live in the Next.js app at `/api/auth/[...all]`.

## Acceptance criteria

- [ ] `GET /v1/users/me` returns the authenticated user
- [ ] `PATCH /v1/users/me` updates name and/or image
- [ ] No password-change or email-change endpoints exist on NestJS
- [ ] Unauthenticated calls return 401 (handled by global `SessionGuard`)

## Next

→ [24 – Companies Module](./24-backend-companies-module.md)
