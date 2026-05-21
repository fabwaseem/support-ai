import { applyDecorators, SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';
/** Matches @thallesp/nestjs-better-auth AllowAnonymous metadata when its global guard is on. */
const BETTER_AUTH_PUBLIC_KEY = 'PUBLIC';

export const Public = () =>
  applyDecorators(
    SetMetadata(IS_PUBLIC_KEY, true),
    SetMetadata(BETTER_AUTH_PUBLIC_KEY, true),
  );
